import { munieru } from '@munierujp/eslint-config'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist/']),
  ...munieru({ ts: true }),
  {
    rules: {
      'no-console': 'error'
    }
  }
])
