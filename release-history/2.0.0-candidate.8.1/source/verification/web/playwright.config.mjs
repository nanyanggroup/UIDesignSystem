import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  retries: 0,
  timeout: 60000,
  outputDir: process.env.EVIDENCE_DIR || 'test-results',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4178',
    browserName: 'chromium',
    channel: process.env.PW_CHANNEL || 'msedge',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: { command: 'node fixture-server.mjs', url: 'http://127.0.0.1:4178', reuseExistingServer: false },
  projects: [
    { name: 'desktop', testMatch: 'contracts.spec.mjs', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', testMatch: 'contracts.spec.mjs', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'reduced', testMatch: 'contracts.spec.mjs', use: { viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: 'reduce' } } },
    { name: 'design-system', testMatch: 'design-system.spec.mjs', use: { viewport: { width: 1280, height: 800 } } }
  ]
});
