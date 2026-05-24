const buildSocketUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:10000'
  const url = new URL('/ws/websocket', apiUrl)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.toString()
}

const encodeFrame = (command, headers = {}, body = '') => {
  const headerLines = Object.entries(headers).map(([key, value]) => `${key}:${value}`)
  const headersPart = headerLines.length > 0 ? `${headerLines.join('\n')}\n` : ''
  return `${command}\n${headersPart}\n${body}\0`
}

const parseFrames = (data) => String(data)
  .split('\0')
  .map((frame) => frame.trim())
  .filter(Boolean)
  .map((frame) => {
    const [head, body = ''] = frame.split('\n\n')
    const [command, ...headerLines] = head.split('\n')
    const headers = Object.fromEntries(headerLines.map((line) => {
      const index = line.indexOf(':')
      return index === -1 ? [line, ''] : [line.slice(0, index), line.slice(index + 1)]
    }))
    return { command, headers, body }
  })

export const connectRealtime = ({ token, userId, onMessage, onStatus, extraSubscriptions = [] }) => {
  if (!userId || typeof WebSocket === 'undefined') return () => {}

  let socket
  let reconnectTimer
  let closed = false
  let subscriptionId = 0
  const subscriptions = [
    `/topic/notifications/${userId}`,
    `/topic/appointments/${userId}`,
    `/topic/lab-reports/${userId}`,
    '/topic/emergency',
    '/topic/reminders',
    ...extraSubscriptions
  ]

  const connect = () => {
    socket = new WebSocket(buildSocketUrl())

    socket.onopen = () => {
      socket.send(encodeFrame('CONNECT', {
        'accept-version': '1.2',
        host: window.location.host,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      }))
    }

    socket.onmessage = (event) => {
      parseFrames(event.data).forEach((frame) => {
        if (frame.command === 'CONNECTED') {
          onStatus?.('connected')
          subscriptions.forEach((destination) => {
            socket.send(encodeFrame('SUBSCRIBE', {
              id: `sub-${subscriptionId++}`,
              destination,
            }))
          })
          return
        }

        if (frame.command === 'MESSAGE') {
          try {
            onMessage?.(JSON.parse(frame.body), frame.headers.destination)
          } catch {
            onMessage?.(frame.body, frame.headers.destination)
          }
        }
      })
    }

    socket.onclose = () => {
      onStatus?.('disconnected')
      if (!closed) {
        reconnectTimer = window.setTimeout(connect, 3000)
      }
    }
  }

  connect()

  return () => {
    closed = true
    if (reconnectTimer) window.clearTimeout(reconnectTimer)
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(encodeFrame('DISCONNECT'))
    }
    socket?.close()
  }
}
