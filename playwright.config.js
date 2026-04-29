import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  use: {
    baseURL: process.env.BASE_URL || 'http://192.168.0.42:5003',
    extraHTTPHeaders: {},
  },
  reporter: [['list'], ['html', { open: 'never' }]]
});
