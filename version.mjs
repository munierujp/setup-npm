import { readFileSync } from 'node:fs'

function exactVersion (value, source) {
  // Accept only exact registry releases. Never pass a URL, tag or range to npm.
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) {
    throw new Error(`Expected an exact npm version such as 11.17.0 in ${source}.`)
  }
  return value
}

function requestedVersion () {
  const input = process.env.NPM_VERSION_INPUT
  if (input) return exactVersion(input, 'npm-version')

  const file = process.env.PACKAGE_JSON_FILE || 'package.json'
  const { devEngines, packageManager, engines } = JSON.parse(readFileSync(file, 'utf8'))

  if (packageManager !== undefined) {
    if (typeof packageManager !== 'string' || !packageManager.startsWith('npm@')) {
      throw new Error('Expected packageManager to be npm@X.Y.Z.')
    }
    return exactVersion(packageManager.slice(4), 'packageManager')
  }

  const manager = devEngines?.packageManager
  if (manager !== undefined) {
    if (manager?.name !== 'npm') {
      throw new Error('Expected devEngines.packageManager to be an object with name "npm".')
    }
    if (manager.version !== undefined) {
      return exactVersion(manager.version, 'devEngines.packageManager.version')
    }
  }

  if (engines?.npm !== undefined) return exactVersion(engines.npm, 'engines.npm')

  throw new Error(`Set npm-version or specify devEngines.packageManager.version, packageManager or engines.npm in ${file}.`)
}

try {
  console.log(requestedVersion())
} catch (error) {
  console.error('setup-npm:', error.message)
  process.exitCode = 1
}
