import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { tempDir } from './helpers/tempDir.ts'

const SCRIPT = fileURLToPath(new URL('../src/index.ts', import.meta.url))

test('checks RUNNER_TEMP before reading the manifest', t => {
  const result = spawnSync(process.execPath, [SCRIPT], {
    cwd: tempDir(t),
    env: { ...process.env, RUNNER_TEMP: '' },
    encoding: 'utf8'
  })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /::error::.*RUNNER_TEMP is required/)
})

test('fails without publishing a PATH entry when the temporary directory is unavailable', t => {
  const cwd = tempDir(t)
  const output = path.join(cwd, 'paths')
  writeFileSync(output, '')
  writeFileSync(path.join(cwd, 'package.json'), '{"packageManager":"npm@11.17.0"}')
  const result = spawnSync(process.execPath, [SCRIPT], {
    cwd,
    env: { ...process.env, RUNNER_TEMP: path.join(cwd, 'missing'), GITHUB_PATH: output },
    encoding: 'utf8'
  })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /::error::.*ENOENT/)
  assert.equal(readFileSync(output, 'utf8'), '')
})
