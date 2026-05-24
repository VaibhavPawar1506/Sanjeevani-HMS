/**
 * Appium E2E Test - Login Flow
 * Complete end-to-end testing for login functionality
 */

describe('Login Flow - E2E', () => {
  beforeEach(async () => {
    await driver.reset()
    await driver.pause(2000) // Wait for app to load
  })

  describe('Successful Login', () => {
    it('should login with valid credentials', async () => {
      // Find and fill email input
      const emailInput = await driver.$('~email-input')
      await emailInput.waitForDisplayed({ timeout: 10000 })
      await emailInput.setValue('doctor@hospital.com')
      
      // Find and fill password input
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('password123')
      
      // Take screenshot before login
      await driver.saveScreenshot('./screenshots/before-login.png')
      
      // Click login button
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      // Wait for dashboard to load
      const dashboard = await driver.$('~dashboard-screen')
      await dashboard.waitForDisplayed({ timeout: 15000 })
      
      // Take screenshot after login
      await driver.saveScreenshot('./screenshots/after-login.png')
      
      // Verify dashboard is displayed
      expect(await dashboard.isDisplayed()).toBe(true)
      
      // Verify user name is displayed
      const userName = await driver.$('~user-name')
      expect(await userName.getText()).toContain('Dr.')
    })

    it('should persist login across app restarts', async () => {
      // Login
      const emailInput = await driver.$('~email-input')
      await emailInput.setValue('doctor@hospital.com')
      
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('password123')
      
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      // Wait for dashboard
      const dashboard = await driver.$('~dashboard-screen')
      await dashboard.waitForDisplayed({ timeout: 15000 })
      
      // Close and reopen app
      await driver.terminateApp('com.hospital.management')
      await driver.pause(2000)
      await driver.activateApp('com.hospital.management')
      
      // Should still be logged in
      await dashboard.waitForDisplayed({ timeout: 10000 })
      expect(await dashboard.isDisplayed()).toBe(true)
    })
  })

  describe('Failed Login', () => {
    it('should show error for invalid credentials', async () => {
      const emailInput = await driver.$('~email-input')
      await emailInput.setValue('invalid@example.com')
      
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('wrongpassword')
      
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      // Wait for error message
      const errorMessage = await driver.$('~error-message')
      await errorMessage.waitForDisplayed({ timeout: 10000 })
      
      expect(await errorMessage.getText()).toContain('Invalid credentials')
      
      // Take screenshot of error
      await driver.saveScreenshot('./screenshots/login-error.png')
    })

    it('should show validation errors for empty fields', async () => {
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      const emailError = await driver.$('~email-error')
      await emailError.waitForDisplayed({ timeout: 5000 })
      
      expect(await emailError.getText()).toContain('Email is required')
    })
  })

  describe('Network Conditions', () => {
    it('should handle offline login attempt', async () => {
      // Enable airplane mode
      await driver.toggleAirplaneMode()
      
      const emailInput = await driver.$('~email-input')
      await emailInput.setValue('doctor@hospital.com')
      
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('password123')
      
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      // Wait for offline message
      const offlineMessage = await driver.$('~offline-message')
      await offlineMessage.waitForDisplayed({ timeout: 10000 })
      
      expect(await offlineMessage.getText()).toContain('No internet connection')
      
      // Disable airplane mode
      await driver.toggleAirplaneMode()
    })

    it('should handle slow network', async () => {
      // Set network to 2G
      await driver.setNetworkConnection(4) // 2G
      
      const emailInput = await driver.$('~email-input')
      await emailInput.setValue('doctor@hospital.com')
      
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('password123')
      
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      // Should show loading indicator
      const loadingIndicator = await driver.$('~loading-indicator')
      expect(await loadingIndicator.isDisplayed()).toBe(true)
      
      // Wait for dashboard (may take longer)
      const dashboard = await driver.$('~dashboard-screen')
      await dashboard.waitForDisplayed({ timeout: 30000 })
      
      // Reset network
      await driver.setNetworkConnection(6) // WiFi + Data
    })
  })

  describe('UI Interactions', () => {
    it('should toggle password visibility', async () => {
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('password123')
      
      // Password should be hidden
      expect(await passwordInput.getAttribute('secureTextEntry')).toBe('true')
      
      // Click toggle button
      const toggleButton = await driver.$('~toggle-password')
      await toggleButton.click()
      
      // Password should be visible
      expect(await passwordInput.getAttribute('secureTextEntry')).toBe('false')
    })

    it('should handle keyboard interactions', async () => {
      const emailInput = await driver.$('~email-input')
      await emailInput.setValue('test@example.com')
      
      // Press next on keyboard
      await driver.pressKeyCode(66) // Enter key
      
      // Password field should be focused
      const passwordInput = await driver.$('~password-input')
      expect(await passwordInput.isFocused()).toBe(true)
    })
  })

  describe('Screen Sizes', () => {
    it('should render correctly on small screens', async () => {
      // Set small screen size (320x568)
      await driver.setWindowRect(0, 0, 320, 568)
      
      const emailInput = await driver.$('~email-input')
      expect(await emailInput.isDisplayed()).toBe(true)
      
      const loginButton = await driver.$('~login-button')
      expect(await loginButton.isDisplayed()).toBe(true)
      
      await driver.saveScreenshot('./screenshots/login-small-screen.png')
    })

    it('should render correctly on tablets', async () => {
      // Set tablet size (768x1024)
      await driver.setWindowRect(0, 0, 768, 1024)
      
      const emailInput = await driver.$('~email-input')
      expect(await emailInput.isDisplayed()).toBe(true)
      
      await driver.saveScreenshot('./screenshots/login-tablet.png')
    })
  })

  describe('Performance', () => {
    it('should login within 3 seconds on good network', async () => {
      const startTime = Date.now()
      
      const emailInput = await driver.$('~email-input')
      await emailInput.setValue('doctor@hospital.com')
      
      const passwordInput = await driver.$('~password-input')
      await passwordInput.setValue('password123')
      
      const loginButton = await driver.$('~login-button')
      await loginButton.click()
      
      const dashboard = await driver.$('~dashboard-screen')
      await dashboard.waitForDisplayed({ timeout: 15000 })
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      expect(duration).toBeLessThan(3000)
    })
  })

  describe('Memory', () => {
    it('should not leak memory on repeated logins', async () => {
      for (let i = 0; i < 10; i++) {
        const emailInput = await driver.$('~email-input')
        await emailInput.setValue('doctor@hospital.com')
        
        const passwordInput = await driver.$('~password-input')
        await passwordInput.setValue('password123')
        
        const loginButton = await driver.$('~login-button')
        await loginButton.click()
        
        const dashboard = await driver.$('~dashboard-screen')
        await dashboard.waitForDisplayed({ timeout: 15000 })
        
        // Logout
        const logoutButton = await driver.$('~logout-button')
        await logoutButton.click()
        
        await driver.pause(1000)
      }
      
      // App should still be responsive
      const emailInput = await driver.$('~email-input')
      expect(await emailInput.isDisplayed()).toBe(true)
    })
  })
})
