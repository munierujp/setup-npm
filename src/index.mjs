import { addPath, setFailed } from '@actions/core'
import { readManager, setup } from './setup.mjs'

try {
  const manager = readManager('package.json')
  const shims = await setup(manager, process.env.RUNNER_TEMP)

  // Publish only npm and npx after every command succeeds, leaving Yarn and pnpm alone.
  addPath(shims)
} catch (error) {
  setFailed(error.message)
}
