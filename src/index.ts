import { addPath, setFailed } from '@actions/core'
import { readPackageManager } from './readPackageManager.ts'
import { setup } from './setup.ts'

try {
  const temp = process.env['RUNNER_TEMP']
  if (!temp) throw new Error('RUNNER_TEMP is required.')

  const manager = readPackageManager('package.json')
  const shims = await setup(manager, temp)

  // Publish only npm and npx after every command succeeds, leaving Yarn and pnpm alone.
  addPath(shims)
} catch (error) {
  setFailed(error instanceof Error ? error.message : String(error))
}
