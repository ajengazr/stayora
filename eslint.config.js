import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import react from 'eslint-plugin-react'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      react,
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // Mark variables used in JSX (including <motion.div> member expressions)
      // as used, so `no-unused-vars` does not report false positives.
      'react/jsx-uses-vars': 'error',
      // React Compiler "rules of hooks" are opinionated and false-positive on
      // common localStorage-loading / date patterns in this app, so disable them.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/purity': 'off',
      // Context files export both a provider and a hook from the same module —
      // a normal pattern here; fast-refresh warning is not actionable for them.
      'react-refresh/only-export-components': 'off',
    },
  },
])
