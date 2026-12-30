import { writeFileSync } from 'node:fs'
import path from 'node:path'
import type { TestContext } from 'node:test'
import { readPackageManager } from '../../src/readPackageManager.ts'
import { tempDir } from './tempDir.ts'

/**
 * @param t - Test context that owns the workspace.
 * @param manifest - Raw package.json content, or undefined to omit the file.
 * @returns The validated npm specifier.
 */
export function readFromManifest (t: TestContext, manifest: string | undefined) {
  const file = path.join(tempDir(t), 'package.json')
  if (manifest !== undefined) writeFileSync(file, manifest)
  return readPackageManager(file)
}
