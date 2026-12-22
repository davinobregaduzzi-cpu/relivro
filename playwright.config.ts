import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e', timeout: 45_000, workers: 3, fullyParallel: true, reporter: 'list',
  use: { baseURL: 'http://localhost:5173', locale: 'pt-BR', launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }, { name: 'celular', use: { ...devices['Pixel 7'] } }],
});
