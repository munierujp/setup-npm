import { readFileSync } from 'node:fs'

function fail (message) {
  console.error(`setup-npm: ${message}`)
  process.exit(1)
}

let version = process.env.NPM_VERSION_INPUT
if (!version) {
  let manager
  try {
    manager = JSON.parse(readFileSync('package.json', 'utf8'))?.packageManager
  } catch {
    fail('Provide a readable package.json or set npm-version.')
  }
  if (typeof manager !== 'string' || !manager.startsWith('npm@')) {
    fail('Set packageManager to npm@X.Y.Z or provide npm-version.')
  }
  version = manager.slice(4)
}

// Never pass URLs, ranges, tags or extra arguments to Corepack.
if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
  fail('Expected an exact npm version such as 11.17.0.')
}
console.log(version)
