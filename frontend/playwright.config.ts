import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve(process.cwd(), '../.cache/browsers')
import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  reporter: [['list'], ['junit', { outputFile: 'coverage/browser.xml' }]],
  webServer: {
    command:
      process.platform === 'win32'
        ? '.venv\\Scripts\\python.exe -m scripts.browser_store'
        : '.venv/bin/python -m scripts.browser_store',
    cwd: '..',
    url: 'http://127.0.0.1:5173/api/v1/products',
    reuseExistingServer: false,
  },
})
