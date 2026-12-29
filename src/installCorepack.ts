import { exec } from '@actions/exec'

// Renovate tracks this declaration via .github/renovate.json.
const COREPACK_VERSION = '0.37.0'

/**
 * Install the pinned Corepack release locally with the project's Node.js version.
 * @param cwd - Isolated installation directory outside the workspace.
 */
export async function installCorepack (cwd: string): Promise<void> {
  // Use the npm on PATH so engine checks reflect the project's Node.js version.
  await exec('npm', [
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
}
