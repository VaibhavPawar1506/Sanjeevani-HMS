/**
 * Global test setup for Vitest + React Testing Library
 * Runs before every test file
 */
import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll, vi } from 'vitest'

// Cleanup after each test to prevent memory leaks
afterEach(() => {
  cleanup()
})

// ── Browser API stubs ──────────────────────────────────────────────────────────

// localStorage mock
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: vi.fn((key) => store[key] ?? null),
    setItem: vi.fn((key, value) => { store[key] = String(value) }),
    removeItem: vi.fn((key) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// window.print mock
window.print = vi.fn()

// window.open mock
window.open = vi.fn()

// window.location mock (allow href assignment)
delete window.location
window.location = { href: '', assign: vi.fn(), reload: vi.fn() }

// IntersectionObserver mock (required by some Tailwind/animation libs)
global.IntersectionObserver = vi.fn(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// ResizeObserver mock
global.ResizeObserver = vi.fn(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// WebSocket mock
global.WebSocket = vi.fn(() => ({
  send: vi.fn(),
  close: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  readyState: 1,
  OPEN: 1,
}))

// matchMedia mock (Tailwind responsive)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Suppress noisy console.warn/error in tests (keep console.error for real failures)
beforeAll(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
