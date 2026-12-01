import { defineConfig } from 'vite';
export default defineConfig({ build: {
  outDir: 'site-dist',
  rolldownOptions: { onwarn(warning, warn) {
    // This build is the client-only gallery. The separate tsc library build retains directives.
    if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) return;
    warn(warning);
  } }
} });
