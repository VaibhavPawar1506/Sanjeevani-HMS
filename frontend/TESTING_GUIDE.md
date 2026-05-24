# Complete Frontend Testing Guide
## Healthcare Management System - React Dashboard

---

## 📚 Table of Contents
1. [Getting Started](#getting-started)
2. [Test Structure](#test-structure)
3. [Writing Tests](#writing-tests)
4. [Running Tests](#running-tests)
5. [Best Practices](#best-practices)
6. [Common Patterns](#common-patterns)
7. [Troubleshooting](#troubleshooting)

---

## 🚀 Getting Started

### Prerequisites
```bash
# Install dependencies
npm install

# Verify test setup
npm test -- --version
```

### Test Stack
- **Test Runner**: Vitest 4.1.6
- **Testing Library**: @testing-library/react 16.3.2
- **User Events**: @testing-library/user-event 14.6.1
- **Assertions**: @testing-library/jest-dom 6.9.1
- **Mocking**: Vitest built-in + MSW (optional)

---

## 📁 Test Structure

### Directory Layout
```
src/
├── __tests__/
│   ├── setup.js                    # Global test setup
│   ├── components/
│   │   ├── ui/                     # UI component tests
│   │   ├── common/                 # Common component tests
│   │   ├── forms/                  # Form component tests
│   │   └── dashboard/              # Dashboard component tests
│   ├── layouts/                    # Layout component tests
│   ├── pages/                      # Page component tests
│   ├── hooks/                      # Custom hook tests
│   ├── store/                      # State management tests
│   ├── utils/                      # Utility function tests
│   └── mocks/                      # Mock data and handlers
│       ├── handlers.js             # MSW API handlers
│       └── server.js               # MSW server setup
```

### File Naming Convention
- Component: `Button.jsx` → Test: `Button.test.jsx`
- Hook: `useDebounce.js` → Test: `useDebounce.test.js`
- Utility: `helpers.js` → Test: `helpers.test.js`

---

## ✍️ Writing Tests

### Basic Test Template
```javascript
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MyComponent } from '@/components/MyComponent'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('handles user interaction', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    
    render(<MyComponent onClick={handleClick} />)
    await user.click(screen.getByRole('button'))
    
    expect(handleClick).toHaveBeenCalled()
  })
})
```

### Testing with Providers
```javascript
import { renderWithProviders } from '@/__tests__/utils/renderWithProviders'

describe('ComponentWithRouter', () => {
  it('navigates correctly', () => {
    renderWithProviders(<MyComponent />, {
      initialEntries: ['/dashboard']
    })
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })
})
```

### Testing Async Operations
```javascript
import { waitFor } from '@testing-library/react'

it('loads data asynchronously', async () => {
  render(<DataComponent />)
  
  expect(screen.getByText(/loading/i)).toBeInTheDocument()
  
  await waitFor(() => {
    expect(screen.getByText('Data loaded')).toBeInTheDocument()
  })
})
```

### Testing Forms
```javascript
it('submits form with valid data', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn()
  
  render(<LoginForm onSubmit={onSubmit} />)
  
  await user.type(screen.getByLabelText(/email/i), 'test@example.com')
  await user.type(screen.getByLabelText(/password/i), 'password123')
  await user.click(screen.getByRole('button', { name: /submit/i }))
  
  expect(onSubmit).toHaveBeenCalledWith({
    email: 'test@example.com',
    password: 'password123'
  })
})
```

### Testing Accessibility
```javascript
it('is keyboard accessible', async () => {
  const user = userEvent.setup()
  render(<Button>Click Me</Button>)
  
  await user.tab()
  expect(screen.getByRole('button')).toHaveFocus()
  
  await user.keyboard('{Enter}')
  // Assert expected behavior
})

it('has proper ARIA labels', () => {
  render(<Button aria-label="Close dialog">X</Button>)
  expect(screen.getByRole('button', { name: /close dialog/i })).toBeInTheDocument()
})
```

---

## 🏃 Running Tests

### Basic Commands
```bash
# Run all tests
npm test

# Run in watch mode
npm test -- --watch

# Run with coverage
npm test -- --run --coverage

# Run specific file
npm test -- Button.test.jsx

# Run tests matching pattern
npm test -- --grep "Button"

# Run with UI
npm test -- --ui

# Run in specific directory
npm test -- src/__tests__/components/ui
```

### Coverage Reports
```bash
# Generate HTML coverage report
npm test -- --run --coverage

# View coverage report
open coverage/index.html  # macOS
start coverage/index.html # Windows
xdg-open coverage/index.html # Linux
```

### CI/CD Integration
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test -- --run --coverage
      - uses: codecov/codecov-action@v3
```

---

## 🎯 Best Practices

### 1. Test User Behavior, Not Implementation
```javascript
// ❌ Bad - Testing implementation details
expect(component.state.count).toBe(1)

// ✅ Good - Testing user-visible behavior
expect(screen.getByText('Count: 1')).toBeInTheDocument()
```

### 2. Use Accessible Queries
```javascript
// Priority order:
screen.getByRole('button', { name: /submit/i })  // Best
screen.getByLabelText(/email/i)                  // Good for forms
screen.getByText(/hello/i)                       // Good for content
screen.getByTestId('custom-element')             // Last resort
```

### 3. Use userEvent Over fireEvent
```javascript
// ❌ Avoid
fireEvent.click(button)

// ✅ Prefer
const user = userEvent.setup()
await user.click(button)
```

### 4. Test Edge Cases
```javascript
describe('Input validation', () => {
  it('handles empty input', () => { /* ... */ })
  it('handles very long input', () => { /* ... */ })
  it('handles special characters', () => { /* ... */ })
  it('handles null/undefined', () => { /* ... */ })
})
```

### 5. Keep Tests Isolated
```javascript
// ❌ Bad - Tests depend on each other
let sharedState
it('test 1', () => { sharedState = 'value' })
it('test 2', () => { expect(sharedState).toBe('value') })

// ✅ Good - Each test is independent
it('test 1', () => {
  const state = 'value'
  expect(state).toBe('value')
})
```

### 6. Mock External Dependencies
```javascript
// Mock API calls
vi.mock('@/api/auth', () => ({
  authAPI: {
    login: vi.fn().mockResolvedValue({ token: 'test' })
  }
}))

// Mock browser APIs
window.print = vi.fn()
window.open = vi.fn()
```

### 7. Clean Up After Tests
```javascript
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})
```

---

## 🔧 Common Patterns

### Testing Modals
```javascript
it('opens and closes modal', async () => {
  const user = userEvent.setup()
  render(<ModalComponent />)
  
  await user.click(screen.getByRole('button', { name: /open/i }))
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
```

### Testing Dropdowns
```javascript
it('selects option from dropdown', async () => {
  const user = userEvent.setup()
  render(<Select options={options} />)
  
  await user.click(screen.getByRole('button'))
  await user.click(screen.getByText('Option 2'))
  
  expect(screen.getByText('Option 2')).toBeInTheDocument()
})
```

### Testing Tables
```javascript
it('renders table with data', () => {
  const data = [
    { id: 1, name: 'John', age: 30 },
    { id: 2, name: 'Jane', age: 25 },
  ]
  
  render(<Table data={data} />)
  
  expect(screen.getByRole('table')).toBeInTheDocument()
  expect(screen.getAllByRole('row')).toHaveLength(3) // header + 2 rows
})
```

### Testing Pagination
```javascript
it('navigates between pages', async () => {
  const user = userEvent.setup()
  const onPageChange = vi.fn()
  
  render(<Pagination currentPage={0} totalPages={5} onPageChange={onPageChange} />)
  
  await user.click(screen.getByLabelText(/next page/i))
  expect(onPageChange).toHaveBeenCalledWith(1)
})
```

### Testing Search/Filter
```javascript
it('filters results on search', async () => {
  const user = userEvent.setup()
  render(<SearchableList items={items} />)
  
  await user.type(screen.getByPlaceholderText(/search/i), 'test')
  
  expect(screen.getByText('Test Item')).toBeInTheDocument()
  expect(screen.queryByText('Other Item')).not.toBeInTheDocument()
})
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. "Not wrapped in act(...)"
```javascript
// ❌ Problem
fireEvent.click(button)

// ✅ Solution
const user = userEvent.setup()
await user.click(button)
```

#### 2. "Unable to find element"
```javascript
// ❌ Problem
screen.getByText('Loading...')

// ✅ Solution - Wait for element
await screen.findByText('Loaded')
// or
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument()
})
```

#### 3. "Cannot read property of undefined"
```javascript
// ❌ Problem
const { user } = renderWithProviders(<Component />)

// ✅ Solution - Mock the store
vi.mock('@/store/authStore', () => ({
  useAuthStore: () => ({
    user: { id: 1, name: 'Test' },
    token: 'test-token'
  })
}))
```

#### 4. "Test timeout"
```javascript
// Increase timeout for slow tests
it('slow test', async () => {
  // test code
}, 10000) // 10 second timeout
```

#### 5. "Memory leak detected"
```javascript
// Ensure cleanup
afterEach(() => {
  cleanup()
  vi.clearAllTimers()
  vi.clearAllMocks()
})
```

---

## 📊 Coverage Goals

### Target Thresholds
- **Lines**: 80%+
- **Functions**: 85%+
- **Branches**: 75%+
- **Statements**: 80%+

### Checking Coverage
```bash
npm test -- --run --coverage

# View detailed report
open coverage/index.html
```

---

## 🎓 Learning Resources

### Official Documentation
- [Vitest](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Queries](https://testing-library.com/docs/queries/about)
- [User Event](https://testing-library.com/docs/user-event/intro)

### Recommended Reading
- [Common Testing Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Testing Best Practices](https://testingjavascript.com/)
- [Accessibility Testing](https://www.a11yproject.com/checklist/)

---

## 🤝 Contributing

### Adding New Tests
1. Create test file next to component
2. Follow naming convention
3. Use shared utilities
4. Test all user interactions
5. Include accessibility tests
6. Add edge case tests
7. Ensure cleanup

### Test Review Checklist
- [ ] Tests are isolated
- [ ] Uses accessible queries
- [ ] Tests user behavior
- [ ] Includes edge cases
- [ ] Has accessibility tests
- [ ] Proper cleanup
- [ ] Good test names
- [ ] No implementation details

---

**Happy Testing! 🎉**

*For questions or issues, contact the QA team.*
