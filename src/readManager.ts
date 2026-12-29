import { readFileSync } from 'node:fs'

/**
 * Read the exact npm release from the workspace manifest.
 * @param file - Path to the workspace package.json.
 * @returns The validated npm package specifier.
 * @throws If the manifest is unreadable or lacks an exact stable npm release.
 */
export function readManager (file: string): string {
  let manager: unknown
  try {
    manager = JSON.parse(readFileSync(file, 'utf8'))?.packageManager
  } catch {
    throw new Error('Expected a readable, valid package.json at the workspace root.')
  }

  // Only allow exact npm releases from the registry.
  if (typeof manager !== 'string' || !/^npm@(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(manager)) {
    throw new Error('Set packageManager to an exact npm version such as npm@11.17.0.')
  }
  return manager
}
