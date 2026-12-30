import type { exec } from '@actions/exec'
import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { tempDir } from './helpers/tempDir.ts'

const run = mock.fn<typeof exec>(async () => 0)
mock.module('@actions/exec', { exports: { exec: run } })
const { installCorepack } = await import('../src/installCorepack.ts')

test('installs an exact Corepack release locally without running scripts', async t => {
  const cwd = tempDir(t)
  await installCorepack(cwd)

  assert.equal(run.mock.callCount(), 1)
  const call = run.mock.calls[0]
  assert.ok(call)
  const [command, args, options] = call.arguments
  assert.equal(command, 'npm')
  assert.equal(options?.cwd, cwd)
  assert.ok(args)
  assert.deepEqual(args.slice(0, 5), ['install', '--global=false', '--location=project', '--prefix', '.'])
  assert.ok(args.includes('--ignore-scripts'))
  assert.ok(args.includes('--engine-strict'))
  assert.match(args.at(-1) ?? '', /^corepack@\d+\.\d+\.\d+$/)
})
