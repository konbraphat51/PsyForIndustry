/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

// VITE_BASE comes from the shell or `.env` (see `.env.example`); `./` keeps the build relocatable.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const shellBase = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.VITE_BASE;
  return {
    base: shellBase ?? env.VITE_BASE ?? './',
    plugins: [vue()],
    test: { include: ['src/**/*.test.ts'] },
  };
});
