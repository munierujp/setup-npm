import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFromManifest } from './helpers/readFromManifest.ts'

test('returns the exact npm spec from packageManager', t => {
  const result = readFromManifest(t, '{"packageManager":"npm@11.17.0"}')
  assert.equal(result, 'npm@11.17.0')
})

test('distinguishes a missing manifest from malformed JSON', t => {
  assert.throws(() => readFromManifest(t, undefined), { code: 'ENOENT' })
  assert.throws(() => readFromManifest(t, '{'), /Invalid JSON in package\.json/)
})

test('requires packageManager in a valid package.json', t => {
  for (const manifest of ['null', '[]', '{}', '{"packageManager":42}',
    '{"devEngines":{"packageManager":{"name":"npm","version":"11.17.0"}}}']) {
    assert.throws(() => readFromManifest(t, manifest), /packageManager/)
  }
})

test('rejects other managers, URLs, non-exact versions and extra arguments', t => {
  for (const packageManager of [
    'pnpm@10.0.0', 'yarn@4.0.0', 'other@https://example.org/pkg.js',
    'npm@https://example.org/npm.tgz', 'npm@latest', 'npm@^11.0.0',
    'npm@11', 'npm@01.2.3', 'npm@11.0.0-beta.1', 'npm@11.0.0+sha224.abc',
    'npm@11.0.0 --force', 'npm@11.2.3\nfoo=bar', 'npm@11.2.3$(id)'
  ]) {
    assert.throws(() => readFromManifest(t, JSON.stringify({ packageManager })), /packageManager/)
  }
})
