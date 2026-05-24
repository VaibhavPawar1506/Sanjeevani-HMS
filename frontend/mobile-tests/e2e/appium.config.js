/**
 * Appium Configuration for Mobile E2E Testing
 * Enterprise-grade configuration for Android and iOS testing
 */

module.exports = {
  runner: 'local',
  port: 4723,
  
  specs: [
    './mobile-tests/e2e/specs/**/*.spec.js'
  ],
  
  exclude: [],
  
  maxInstances: 1,
  
  capabilities: [
    // Android Configurations
    {
      platformName: 'Android',
      'appium:deviceName': 'Android Emulator',
      'appium:platformVersion': '14.0',
      'appium:app': './android/app/build/outputs/apk/release/app-release.apk',
      'appium:automationName': 'UiAutomator2',
      'appium:newCommandTimeout': 240,
      'appium:androidInstallTimeout': 90000,
      'appium:autoGrantPermissions': true,
      'appium:noReset': false,
      'appium:fullReset': false,
    },
    {
      platformName: 'Android',
      'appium:deviceName': 'Android Emulator',
      'appium:platformVersion': '13.0',
      'appium:app': './android/app/build/outputs/apk/release/app-release.apk',
      'appium:automationName': 'UiAutomator2',
    },
    {
      platformName: 'Android',
      'appium:deviceName': 'Android Emulator',
      'appium:platformVersion': '11.0',
      'appium:app': './android/app/build/outputs/apk/release/app-release.apk',
      'appium:automationName': 'UiAutomator2',
    },
    {
      platformName: 'Android',
      'appium:deviceName': 'Android Emulator',
      'appium:platformVersion': '9.0',
      'appium:app': './android/app/build/outputs/apk/release/app-release.apk',
      'appium:automationName': 'UiAutomator2',
    },
  ],
  
  logLevel: 'info',
  bail: 0,
  baseUrl: 'http://localhost',
  waitforTimeout: 30000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  
  services: [
    ['appium', {
      args: {
        relaxedSecurity: true,
        log: './appium.log',
      },
      logPath: './logs/',
    }]
  ],
  
  framework: 'mocha',
  reporters: [
    'spec',
    ['allure', {
      outputDir: 'allure-results',
      disableWebdriverStepsReporting: true,
      disableWebdriverScreenshotsReporting: false,
    }],
    ['junit', {
      outputDir: './test-results',
      outputFileFormat: function(options) {
        return `results-${options.cid}.xml`
      }
    }]
  ],
  
  mochaOpts: {
    ui: 'bdd',
    timeout: 60000,
    require: ['@babel/register']
  },
  
  // Hooks
  before: function (capabilities, specs) {
    console.log('Starting test suite...')
  },
  
  beforeTest: function (test, context) {
    console.log(`Running test: ${test.title}`)
  },
  
  afterTest: async function(test, context, { error, result, duration, passed, retries }) {
    if (error) {
      await driver.takeScreenshot()
    }
  },
  
  after: function (result, capabilities, specs) {
    console.log('Test suite completed')
  },
}
