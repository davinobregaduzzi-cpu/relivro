import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/{unit,db}/**/*.test.ts'], fileParallelism: false, testTimeout: 20000, hookTimeout: 30000 } });
