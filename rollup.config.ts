import commonjs from '@rollup/plugin-commonjs'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'
import typescript from '@rollup/plugin-typescript'
import { defineConfig } from 'rollup'
import license from 'rollup-plugin-license'

export default defineConfig({
  input: 'src/index.ts',
  output: {
    file: 'dist/index.js',
    format: 'es'
  },
  plugins: [
    typescript({ include: ['src/**/*.ts'] }),
    nodeResolve({ preferBuiltins: true }),
    commonjs(),
    terser(),
    license({ thirdParty: { output: 'dist/licenses.txt' } })
  ]
})
