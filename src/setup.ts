import { exec } from '@actions/exec'
import { mkdirSync, mkdtempSync } from 'node:fs'
import path from 'node:path'

// Renovate tracks this declaration via .github/renovate.json.
const COREPACK_VERSION = '0.37.0'
const COREPACK_BIN = './node_modules/.bin/corepack'

/**
 * Install Corepack and cache npm outside the workspace.
 * @param manager - Exact npm specifier validated by readManager.
 * @param temp - Runner directory for temporary files.
 * @param run - Command runner used for npm and Corepack.
 * @returns The directory containing the npm and npx shims.
 */
export async function setup (manager: string, temp: string, run = exec): Promise<string> {
  // Keep the project's dependencies, .npmrc and devEngines out of the bootstrap.
  const cwd = mkdtempSync(path.join(temp, 'setup-npm-'))
  const shims = path.join(cwd, 'shims')

  // Use the npm on PATH so engine checks reflect the project's Node.js version.
  await run('npm', [
    'install',
    '--global=false',
    '--prefix', '.',
    '--no-save',
    '--ignore-scripts',
    '--engine-strict',
    '--no-audit',
    '--no-fund',
    `corepack@${COREPACK_VERSION}`
  ], { cwd })

  mkdirSync(shims)
  // Resolve the local executable relative to cwd, even when the path contains spaces.
  await run(COREPACK_BIN, ['enable', 'npm', '--install-directory', 'shims'], { cwd })

  // Cache the exact npm release for offline use without changing Corepack's defaults.
  await run(COREPACK_BIN, ['install', '-g', '--cache-only', manager], {
    cwd,
    env: { ...process.env, COREPACK_DEFAULT_TO_LATEST: '0' }
  })

  return shims
}
