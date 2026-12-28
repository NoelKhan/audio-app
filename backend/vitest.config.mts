import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { globals: true, include: ['tests/**/*.test.ts'], globalSetup: 'tests/globalSetup.ts', testTimeout: 20_000 },
});
