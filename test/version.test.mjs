import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../version.mjs', import.meta.url))

function resolve (t, manifest) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'setup-npm-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  if (manifest !== undefined) writeFileSync(path.join(cwd, 'package.json'), manifest)
  return spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' })
}

test('returns the exact npm spec from packageManager', t => {
  const result = resolve(t, '{"packageManager":"npm@11.17.0"}')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), 'npm@11.17.0')
})

test('requires packageManager in a valid package.json', t => {
  for (const manifest of [undefined, '{', 'null', '[]', '{}', '{"packageManager":42}',
    '{"devEngines":{"packageManager":{"name":"npm","version":"11.17.0"}}}']) {
    const result = resolve(t, manifest)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /setup-npm:/)
  }
})

test('rejects other managers, URLs, non-exact versions and extra arguments', t => {
  for (const packageManager of [
    'pnpm@10.0.0', 'yarn@4.0.0', 'other@https://example.org/pkg.js',
    'npm@https://example.org/npm.tgz', 'npm@latest', 'npm@^11.0.0',
    'npm@11', 'npm@01.2.3', 'npm@11.0.0-beta.1', 'npm@11.0.0+sha224.abc',
    'npm@11.0.0 --force', 'npm@11.2.3\nfoo=bar', 'npm@11.2.3$(id)'
  ]) {
    const result = resolve(t, JSON.stringify({ packageManager }))
    assert.equal(result.status, 1, packageManager)
    assert.equal(result.stdout, '')
  }
})
