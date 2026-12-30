import { exec } from '@actions/exec'
import { mkdirSync, mkdtempSync } from 'node:fs'
import path from 'node:path'
import { installCorepack } from './installCorepack.ts'

// Use a relative path because @actions/exec splits the command string on spaces.
const COREPACK_BIN = './node_modules/.bin/corepack'

/**
 * @param manager - Exact npm specifier from `readPackageManager`.
 * @param temp - Runner directory for temporary files.
 * @returns The directory containing the npm and npx shims.
 */
export async function setup (manager: string, temp: string): Promise<string> {
  // Install outside the workspace so its .npmrc and devEngines cannot block setup.
  const cwd = mkdtempSync(path.join(temp, 'setup-npm-'))
  const shims = path.join(cwd, 'shims')

  await installCorepack(cwd)

  mkdirSync(shims)
  await exec(COREPACK_BIN, ['enable', 'npm', '--install-directory', 'shims'], { cwd })

  // Support offline steps without changing Corepack's defaults.
  await exec(COREPACK_BIN, ['install', '-g', '--cache-only', manager], {
    cwd,
    env: { ...process.env, COREPACK_DEFAULT_TO_LATEST: '0' }
  })

  return shims
}
