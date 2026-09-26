import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default defineConfig([
  { files: ['src/**/*.{ts,tsx}'] },
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
]);
