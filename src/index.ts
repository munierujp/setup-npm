import { addPath, setFailed } from '@actions/core'
import { readPackageManager } from './readPackageManager.ts'
import { setup } from './setup.ts'

try {
  const temp = process.env['RUNNER_TEMP']
  if (!temp) throw new Error('RUNNER_TEMP is required.')

  const manager = readPackageManager('package.json')
  const shims = await setup(manager, temp)

  // Only expose the shims so we don't shadow Yarn or pnpm.
  addPath(shims)
} catch (error) {
  setFailed(error instanceof Error ? error.message : String(error))
}
