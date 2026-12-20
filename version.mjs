import { readFileSync } from 'node:fs'

function exactVersion (value, source) {
  // Accept only exact registry releases. Never pass a URL, tag or range to npm.
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) {
    throw new Error(`Expected an exact npm version such as 11.17.0 in ${source}.`)
  }
  return value
}

const sources = ['packageManager', 'devEngines.packageManager', 'engines.npm']

function versionFrom (manifest, source) {
  switch (source) {
    case 'packageManager': {
      const value = manifest.packageManager
      if (value === undefined) return
      if (typeof value !== 'string' || !value.startsWith('npm@')) {
        throw new Error('Expected packageManager to be npm@X.Y.Z.')
      }
      return exactVersion(value.slice(4), source)
    }
    case 'devEngines.packageManager': {
      const manager = manifest.devEngines?.packageManager
      if (manager === undefined) return
      if (manager?.name !== 'npm') {
        throw new Error('Expected devEngines.packageManager to be an object with name "npm".')
      }
      if (manager.version === undefined) return
      return exactVersion(manager.version, 'devEngines.packageManager.version')
    }
    case 'engines.npm': {
      const value = manifest.engines?.npm
      if (value === undefined) return
      return exactVersion(value, source)
    }
  }
}

function requestedVersion () {
  const input = process.env.NPM_VERSION_INPUT
  if (input) return exactVersion(input, 'npm-version')

  const source = process.env.NPM_VERSION_SOURCE || 'auto'
  if (source !== 'auto' && !sources.includes(source)) {
    throw new Error(`Expected npm-version-source to be auto or one of: ${sources.join(', ')}.`)
  }

  const file = process.env.PACKAGE_JSON_FILE || 'package.json'
  const manifest = JSON.parse(readFileSync(file, 'utf8'))
  const candidates = source === 'auto' ? sources : [source]
  for (const candidate of candidates) {
    const version = versionFrom(manifest, candidate)
    if (version !== undefined) return version
  }

  throw new Error(`No npm version found in ${file}. Checked: ${candidates.join(', ')}.`)
}

try {
  console.log(requestedVersion())
} catch (error) {
  console.error('setup-npm:', error.message)
  process.exitCode = 1
}
