import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../dist/version.mjs', import.meta.url))

/**
 * Run the distributed script in an isolated workspace.
 * @param t - Test context for workspace cleanup.
 * @param version - Explicit npm version, or an empty string to read the manifest.
 * @param manifest - Raw file contents. Omit to simulate a missing file.
 * @param file - Manifest path input. Leave empty to use package.json.
 * @returns The exit status and captured output of the script.
 */
function resolve (t: TestContext, version: string, manifest?: string, file = '') {
  const cwd = mkdtempSync(path.join(tmpdir(), 'setup-npm-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  if (manifest !== undefined) writeFileSync(path.join(cwd, file || 'package.json'), manifest)
  return spawnSync(process.execPath, [script], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NPM_VERSION_INPUT: version, PACKAGE_JSON_FILE: file }
  })
}

test('reads package.json when both inputs are omitted', t => {
  const result = resolve(t, '', '{"packageManager":"npm@11.17.0"}')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), '11.17.0')
})

test('reads the requested manifest', t => {
  const result = resolve(t, '', '{"packageManager":"npm@11.17.0"}', 'nested package.json')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), '11.17.0')
})

test('explicit input skips reading the manifest', t => {
  const result = resolve(t, '10.9.9')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), '10.9.9')
})

test('explicit input takes precedence over the selected manifest', t => {
  const result = resolve(t, '11.12.1', '{"packageManager":"npm@11.17.0"}')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), '11.12.1')
})

test('rejects missing, invalid or non-npm manifests', t => {
  for (const manifest of [
    undefined, '{', 'null', '[]', '{}',
    '{"packageManager":42}',
    '{"packageManager":"pnpm@10.0.0"}',
    '{"packageManager":"npm@latest"}'
  ]) {
    const result = resolve(t, '', manifest)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /setup-npm:/)
  }
})

test('rejects ranges, malformed versions, URLs and extra arguments', t => {
  for (const version of ['^11.0.0', '11', '01.2.3', '11.2.3\nfoo=bar', 'latest', 'https://example.org', '11.0.0 --force']) {
    const result = resolve(t, version, '{"packageManager":"npm@11.17.0"}')
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
  }
})
