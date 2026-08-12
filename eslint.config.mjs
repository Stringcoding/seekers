import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  // Next.js + Core Web Vitals
  ...nextVitals,

  // Global ignores
  globalIgnores([
    '.next/**',
    'node_modules/**',
    'out/**',
    'build/**',
    'dist/**',
    'next-env.d.ts',
  ]),

  // Project-specific overrides
  {
    rules: {
      // Add custom rules here
    },
  },
]);