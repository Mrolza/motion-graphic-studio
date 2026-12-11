import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:3105',
    headless: true,
    launchOptions: {
      args: ['--use-gl=angle', '--use-angle=swiftshader'],
    },
  },
  webServer: {
    command: 'node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3105',
    url: 'http://127.0.0.1:3105/settings',
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      MGS_LLM: 'mock',
      GEMINI_API_KEY: 'CANARY_xyz',
    },
  },
});
