import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { TestContext } from 'node:test'

/**
 * @param t - Test context that owns the workspace.
 * @returns A workspace removed after the test.
 */
export function tempDir (t: TestContext) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'setup-npm-test-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return cwd
}
