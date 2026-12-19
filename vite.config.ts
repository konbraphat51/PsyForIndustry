/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Set VITE_BASE (e.g. "/PsyForIndustry/") when deploying to GitHub Pages.
const base = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.VITE_BASE ?? './';

export default defineConfig({
  base,
  plugins: [vue()],
  test: { include: ['src/**/*.test.ts'] },
});
