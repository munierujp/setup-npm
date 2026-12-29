import { readFileSync } from 'node:fs'

/**
 * Read the exact npm release from the workspace manifest.
 * @param file - Path to the workspace package.json.
 * @returns The validated npm package specifier.
 * @throws If the manifest is unreadable or lacks an exact stable npm release.
 */
export function readPackageManager (file: string): string {
  const contents = readFileSync(file, 'utf8')
  let manifest: unknown
  try {
    manifest = JSON.parse(contents)
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    throw new Error('Invalid JSON in package.json.', { cause: error })
  }

  const manager = manifest && typeof manifest === 'object' && 'packageManager' in manifest
    ? manifest.packageManager
    : undefined

  // Only allow exact npm releases from the registry.
  if (typeof manager !== 'string' || !/^npm@(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(manager)) {
    throw new Error('Set packageManager to an exact npm version such as npm@11.17.0.')
  }
  return manager
}
