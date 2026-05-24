import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { connectRealtime } from '@/api/realtime'

class MockWebSocket {
  static OPEN = 1
  static instances = []

  constructor(url) {
    this.url = url
    this.readyState = MockWebSocket.OPEN
    this.send = vi.fn()
    this.close = vi.fn(() => {
      this.onclose?.()
    })
    MockWebSocket.instances.push(this)
  }
}

describe('web dashboard realtime STOMP client', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    MockWebSocket.instances = []
    global.WebSocket = MockWebSocket
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not connect without a user id', () => {
    const cleanup = connectRealtime({ token: 'jwt', onMessage: vi.fn() })

    expect(MockWebSocket.instances).toHaveLength(0)
    expect(cleanup).toEqual(expect.any(Function))
  })

  it('connects with JWT and subscribes to all patient-critical channels after CONNECTED', () => {
    const onStatus = vi.fn()
    connectRealtime({
      token: 'jwt-token',
      userId: 42,
      onMessage: vi.fn(),
      onStatus,
      extraSubscriptions: ['/topic/queue/doctor-9'],
    })

    const socket = MockWebSocket.instances[0]
    socket.onopen()
    expect(socket.send).toHaveBeenCalledWith(expect.stringContaining('Authorization:Bearer jwt-token'))

    socket.onmessage({ data: 'CONNECTED\nversion:1.2\n\n\0' })

    expect(onStatus).toHaveBeenCalledWith('connected')
    const sentFrames = socket.send.mock.calls.map(([frame]) => frame)
    expect(sentFrames).toEqual(expect.arrayContaining([
      expect.stringContaining('destination:/topic/notifications/42'),
      expect.stringContaining('destination:/topic/appointments/42'),
      expect.stringContaining('destination:/topic/lab-reports/42'),
      expect.stringContaining('destination:/topic/emergency'),
      expect.stringContaining('destination:/topic/reminders'),
      expect.stringContaining('destination:/topic/queue/doctor-9'),
    ]))
  })

  it('parses JSON messages and reports destination for synchronization handlers', () => {
    const onMessage = vi.fn()
    connectRealtime({ userId: 7, onMessage })
    const socket = MockWebSocket.instances[0]

    socket.onmessage({
      data: 'MESSAGE\ndestination:/topic/appointments/7\n\n{"type":"APPOINTMENT_CONFIRMED","id":123}\0',
    })

    expect(onMessage).toHaveBeenCalledWith(
      { type: 'APPOINTMENT_CONFIRMED', id: 123 },
      '/topic/appointments/7'
    )
  })

  it('falls back to raw message bodies for non-json payloads', () => {
    const onMessage = vi.fn()
    connectRealtime({ userId: 7, onMessage })
    const socket = MockWebSocket.instances[0]

    socket.onmessage({ data: 'MESSAGE\ndestination:/topic/reminders\n\nheartbeat-ok\0' })

    expect(onMessage).toHaveBeenCalledWith('heartbeat-ok', '/topic/reminders')
  })

  it('schedules reconnect on unexpected close and cancels it during cleanup', () => {
    const onStatus = vi.fn()
    const cleanup = connectRealtime({ userId: 7, onStatus })
    const socket = MockWebSocket.instances[0]

    socket.onclose()
    expect(onStatus).toHaveBeenCalledWith('disconnected')
    expect(MockWebSocket.instances).toHaveLength(1)

    vi.advanceTimersByTime(2999)
    expect(MockWebSocket.instances).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(MockWebSocket.instances).toHaveLength(2)

    cleanup()
    MockWebSocket.instances[1].onclose()
    vi.advanceTimersByTime(3000)
    expect(MockWebSocket.instances).toHaveLength(2)
  })

  it('sends DISCONNECT before closing an open socket', () => {
    const cleanup = connectRealtime({ userId: 7 })
    const socket = MockWebSocket.instances[0]

    cleanup()

    expect(socket.send).toHaveBeenCalledWith(expect.stringMatching(/^DISCONNECT/))
    expect(socket.close).toHaveBeenCalled()
  })
})
