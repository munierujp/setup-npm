import { exec } from '@actions/exec'
import { mkdirSync, mkdtempSync } from 'node:fs'
import path from 'node:path'
import { installCorepack } from './installCorepack.ts'

const COREPACK_BIN = './node_modules/.bin/corepack'

/**
 * Install Corepack and cache npm outside the workspace.
 * @param manager - Exact npm specifier validated by readPackageManager.
 * @param temp - Runner directory for temporary files.
 * @returns The directory containing the npm and npx shims.
 */
export async function setup (manager: string, temp: string): Promise<string> {
  // Keep the project's dependencies, .npmrc and devEngines out of the bootstrap.
  const cwd = mkdtempSync(path.join(temp, 'setup-npm-'))
  const shims = path.join(cwd, 'shims')

  await installCorepack(cwd)

  mkdirSync(shims)
  // Resolve the local executable relative to cwd, even when the path contains spaces.
  await exec(COREPACK_BIN, ['enable', 'npm', '--install-directory', 'shims'], { cwd })

  // Cache the exact npm release for offline use without changing Corepack's defaults.
  await exec(COREPACK_BIN, ['install', '-g', '--cache-only', manager], {
    cwd,
    env: { ...process.env, COREPACK_DEFAULT_TO_LATEST: '0' }
  })

  return shims
}
