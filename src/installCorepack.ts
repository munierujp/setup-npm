import { exec } from '@actions/exec'

// Renovate tracks this declaration via .github/renovate.json.
const COREPACK_VERSION = '0.37.0'

/**
 * Run npm from PATH to check Corepack against the workflow's Node.js version.
 * @param cwd - Isolated installation directory outside the workspace.
 */
export async function installCorepack (cwd: string): Promise<void> {
  await exec('npm', [
    'install',
    '--global=false',
    '--location=project',
    '--prefix', '.',
    '--no-save',
    '--ignore-scripts',
    '--engine-strict',
    '--no-audit',
    '--no-fund',
    `corepack@${COREPACK_VERSION}`
  ], { cwd })
}
