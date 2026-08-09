import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Flags every fetch-on-mount hook (setState after an awaited call inside
      // a useEffect-triggered async function) as if it were synchronous —
      // exactly the plain useState/useEffect data-fetching pattern this
      // project intentionally uses instead of a data-fetching library.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
