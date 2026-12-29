import { addPath, setFailed } from '@actions/core'
import { readManager } from './read-manager.ts'
import { setup } from './setup.ts'

try {
  const manager = readManager('package.json')
  const temp = process.env['RUNNER_TEMP']
  if (!temp) throw new Error('RUNNER_TEMP is required.')
  const shims = await setup(manager, temp)

  // Publish only npm and npx after every command succeeds, leaving Yarn and pnpm alone.
  addPath(shims)
} catch (error) {
  setFailed(error instanceof Error ? error.message : String(error))
}
