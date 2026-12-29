import type { exec } from '@actions/exec'
import assert from 'node:assert/strict'
import path from 'node:path'
import { beforeEach, mock, test } from 'node:test'
import { tempDir } from './helpers/tempDir.ts'

// Register the mock before loading setup so its static import uses the fake exec.
const run = mock.fn<typeof exec>(async () => 0)
mock.module('@actions/exec', { exports: { exec: run } })
const { setup } = await import('../src/setup.ts')

beforeEach(() => run.mock.resetCalls())

test('caches the selected npm in an isolated setup before exposing its shims', async t => {
  const temp = tempDir(t)
  const shims = await setup('npm@11.17.0', temp)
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

test('stops before enabling shims when Corepack installation fails', async t => {
  run.mock.mockImplementationOnce(async () => {
    throw new Error('Installation failed')
  })
  await assert.rejects(setup('npm@11.17.0', tempDir(t)), /Installation failed/)
  assert.equal(run.mock.callCount(), 1)
})
