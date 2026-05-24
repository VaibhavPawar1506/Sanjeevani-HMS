/**
 * Shared test utility — wraps components with all required providers.
 * Import this instead of @testing-library/react in every test.
 */
import React from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

/**
 * Creates a fresh QueryClient for each test (no shared cache).
 */
export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  })

/**
 * Full provider wrapper: Router + React Query + Toast
 */
export const renderWithProviders = (
  ui,
  {
    initialEntries = ['/'],
    queryClient = createTestQueryClient(),
    ...renderOptions
  } = {}
) => {
  const Wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        {children}
        <Toaster />
      </MemoryRouter>
    </QueryClientProvider>
  )

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient,
  }
}

/**
 * Minimal wrapper — just MemoryRouter (for components that don't need React Query)
 */
export const renderWithRouter = (ui, { initialEntries = ['/'] } = {}) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
  )

export { render } from '@testing-library/react'
