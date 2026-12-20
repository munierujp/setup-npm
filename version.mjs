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

  const source = process.env.NPM_VERSION_SOURCE || 'devEngines.packageManager'
  const file = process.env.PACKAGE_JSON_FILE || 'package.json'
  const manifest = JSON.parse(readFileSync(file, 'utf8'))

  switch (source) {
    case 'packageManager': {
      const value = manifest.packageManager
      if (typeof value !== 'string' || !value.startsWith('npm@')) {
        throw new Error(`Expected packageManager to be npm@X.Y.Z in ${file}.`)
      }
      return exactVersion(value.slice(4), source)
    }
    case 'devEngines.packageManager': {
      const manager = manifest.devEngines?.packageManager
      if (manager?.name !== 'npm') {
        throw new Error('Expected devEngines.packageManager to be an object with name "npm".')
      }
      return exactVersion(manager.version, 'devEngines.packageManager.version')
    }
    case 'engines.npm':
      return exactVersion(manifest.engines?.npm, source)
    default:
      throw new Error('Expected npm-version-source to be devEngines.packageManager, packageManager or engines.npm.')
  }
}

try {
  console.log(requestedVersion())
} catch (error) {
  console.error('setup-npm:', error.message)
  process.exitCode = 1
}
