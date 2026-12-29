import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { exec } from '@actions/exec'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'
import { readManager, setup } from '../src/setup.ts'

/**
 * @param t - Test context that owns the workspace.
 * @returns A workspace removed after the test.
 */
function tempDir (t: TestContext) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'setup-npm-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return cwd
}

/**
 * @param t - Test context that owns the workspace.
 * @param manifest - Raw package.json content, or undefined to omit the file.
 * @returns The validated npm specifier.
 */
function resolve (t: TestContext, manifest: string | undefined) {
  const file = path.join(tempDir(t), 'package.json')
  if (manifest !== undefined) writeFileSync(file, manifest)
  return readManager(file)
}

test('returns the exact npm spec from packageManager', t => {
  const result = resolve(t, '{"packageManager":"npm@11.17.0"}')
  assert.equal(result, 'npm@11.17.0')
})

test('requires packageManager in a valid package.json', t => {
  for (const manifest of [undefined, '{', 'null', '[]', '{}', '{"packageManager":42}',
    '{"devEngines":{"packageManager":{"name":"npm","version":"11.17.0"}}}']) {
    assert.throws(() => resolve(t, manifest), /package.json|packageManager/)
  }
})

test('rejects other managers, URLs, non-exact versions and extra arguments', t => {
  for (const packageManager of [
    'pnpm@10.0.0', 'yarn@4.0.0', 'other@https://example.org/pkg.js',
    'npm@https://example.org/npm.tgz', 'npm@latest', 'npm@^11.0.0',
    'npm@11', 'npm@01.2.3', 'npm@11.0.0-beta.1', 'npm@11.0.0+sha224.abc',
    'npm@11.0.0 --force', 'npm@11.2.3\nfoo=bar', 'npm@11.2.3$(id)'
  ]) {
    assert.throws(() => resolve(t, JSON.stringify({ packageManager })), /packageManager/)
  }
})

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

test('fails without publishing a PATH entry when the temporary directory is unavailable', t => {
  const cwd = tempDir(t)
  const output = path.join(cwd, 'paths')
  writeFileSync(output, '')
  writeFileSync(path.join(cwd, 'package.json'), '{"packageManager":"npm@11.17.0"}')
  const script = fileURLToPath(new URL('../src/index.ts', import.meta.url))
  const result = spawnSync(process.execPath, [script], {
    cwd,
    env: { ...process.env, RUNNER_TEMP: path.join(cwd, 'missing'), GITHUB_PATH: output },
    encoding: 'utf8'
  })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /::error::.*ENOENT/)
  assert.equal(readFileSync(output, 'utf8'), '')
})
