import type { exec } from '@actions/exec'
import assert from 'node:assert/strict'
import path from 'node:path'
import { test } from 'node:test'
import { setup } from '../src/setup.ts'
import { tempDir } from './helpers/temp-dir.ts'

test('caches the selected npm in an isolated setup before exposing its shims', async t => {
  const temp = tempDir(t)
  const run = t.mock.fn<typeof exec>(async () => 0)
  const shims = await setup('npm@11.17.0', temp, run)
  const cwd = path.dirname(shims)
  assert.equal(path.dirname(cwd), temp)
  assert.equal(path.basename(shims), 'shims')
  const calls = run.mock.calls.map(call => call.arguments)
  assert.equal(calls.length, 3)
  assert.ok(calls.every(call => call[2]?.cwd === cwd))
  const [install, enable, cache] = calls
  assert.ok(install && enable && cache)
  assert.equal(install[0], 'npm')
  assert.ok(install[1]?.includes('--global=false'))
  assert.deepEqual(enable[1], ['enable', 'npm', '--install-directory', 'shims'])
  assert.deepEqual(cache[1], ['install', '-g', '--cache-only', 'npm@11.17.0'])
  assert.equal(cache[2]?.env?.['COREPACK_DEFAULT_TO_LATEST'], '0')
})
