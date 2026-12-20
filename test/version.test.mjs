import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../version.mjs', import.meta.url))

function resolve (t, version, manifest, source = '') {
  const cwd = mkdtempSync(join(tmpdir(), 'setup-npm-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const file = 'nested package.json'
  if (manifest !== undefined) writeFileSync(join(cwd, file), manifest)
  return spawnSync(process.execPath, [script], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NPM_VERSION_INPUT: version, NPM_VERSION_SOURCE: source, PACKAGE_JSON_FILE: file }
  })
}

test('reads the requested manifest', t => {
  const result = resolve(t, '', '{"packageManager":"npm@11.17.0"}')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), '11.17.0')
})

test('explicit input skips reading the manifest', t => {
  const result = resolve(t, '10.9.9')
  assert.equal(result.status, 0)
  assert.equal(result.stdout.trim(), '10.9.9')
})

test('rejects missing, invalid or non-npm manifests', t => {
  for (const manifest of [undefined, '{', '{}', '{"packageManager":"pnpm@10.0.0"}', '{"packageManager":"npm@latest"}']) {
    const result = resolve(t, '', manifest)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, /setup-npm:/)
  }
})

test('rejects ranges, malformed versions, URLs and extra arguments', t => {
  for (const version of ['^11.0.0', '11', '01.2.3', '11.2.3\nfoo=bar', 'latest', 'https://example.org', '11.0.0 --force']) {
    const result = resolve(t, version)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
  }
})

test('selects the first configured version in priority order', t => {
  const manifest = {
    devEngines: { packageManager: { name: 'npm', version: '11.17.0' } },
    packageManager: 'npm@11.12.1',
    engines: { npm: '10.9.9' }
  }
  function check (input, expected) {
    const result = resolve(t, input, JSON.stringify(manifest))
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout.trim(), expected)
  }

  check('11.18.0', '11.18.0')
  check('', '11.12.1')
  delete manifest.packageManager
  check('', '11.17.0')
  delete manifest.devEngines.packageManager.version
  check('', '10.9.9')
})

test('ignores lower priority ranges when an exact version wins', t => {
  const result = resolve(t, '', JSON.stringify({
    packageManager: 'npm@11.17.0',
    devEngines: { packageManager: { name: 'npm', version: '>=11.10.0' } },
    engines: { npm: '>=10' }
  }))
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), '11.17.0')
})

test('reports invalid sources without silently choosing a lower priority version', t => {
  const fallback = { engines: { npm: '10.9.9' } }
  for (const [manifest, source] of [
    [{ ...fallback, devEngines: { packageManager: { name: 'npm', version: '^11' } } }, 'devEngines.packageManager.version'],
    [{ ...fallback, devEngines: { packageManager: { name: 'pnpm', version: '10.0.0' } } }, 'devEngines.packageManager'],
    [{ ...fallback, packageManager: 'npm@latest' }, 'packageManager'],
    [{ ...fallback, packageManager: 'yarn@4.0.0' }, 'packageManager'],
    [{ engines: { npm: '>=10' } }, 'engines.npm'],
    [{ engines: { npm: ['11.17.0'] } }, 'engines.npm']
  ]) {
    const result = resolve(t, '', JSON.stringify(manifest))
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.ok(result.stderr.includes(source), result.stderr)
  }
})

test('selects only the requested source in a custom manifest', t => {
  const manifest = JSON.stringify({
    packageManager: 'npm@11.17.0',
    devEngines: { packageManager: { name: 'npm', version: '11.12.1' } },
    engines: { npm: '10.9.9' }
  })
  for (const [source, expected] of [
    ['auto', '11.17.0'],
    ['packageManager', '11.17.0'],
    ['devEngines.packageManager', '11.12.1'],
    ['engines.npm', '10.9.9']
  ]) {
    const result = resolve(t, '', manifest, source)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout.trim(), expected)
  }
})

test('an explicit version bypasses source selection and file access', t => {
  const result = resolve(t, '11.17.0', undefined, 'engines.npm')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout.trim(), '11.17.0')
})

test('a missing or invalid selected source never falls back', t => {
  for (const [source, manifest] of [
    ['packageManager', { engines: { npm: '11.17.0' } }],
    ['devEngines.packageManager', { packageManager: 'npm@11.17.0', devEngines: { packageManager: { name: 'npm' } } }],
    ['engines.npm', { packageManager: 'npm@11.17.0' }],
    ['engines.npm', { packageManager: 'npm@11.17.0', engines: { npm: '>=10' } }]
  ]) {
    const result = resolve(t, '', JSON.stringify(manifest), source)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
    assert.ok(result.stderr.includes(source), result.stderr)
  }
})

test('rejects an unknown source even when the manifest contains a pin', t => {
  const result = resolve(t, '', '{"packageManager":"npm@11.17.0"}', 'engines.node')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /npm-version-source/)
})
