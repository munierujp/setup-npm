import { exec } from '@actions/exec'
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import path from 'node:path'

const corepackVersion = '0.37.0'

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
    `corepack@${corepackVersion}`
  ], { cwd })

  // Resolve the local executable relative to cwd, even when the path contains spaces.
  const corepack = './node_modules/.bin/corepack'
  mkdirSync(shims)
  await run(corepack, ['enable', 'npm', '--install-directory', 'shims'], { cwd })

  // Cache the exact npm release for offline use without changing Corepack's defaults.
  await run(corepack, ['install', '-g', '--cache-only', manager], {
    cwd,
    env: { ...process.env, COREPACK_DEFAULT_TO_LATEST: '0' }
  })

  return shims
}
