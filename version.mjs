import { readFileSync } from 'node:fs'

function fail (message) {
  console.error(`setup-npm: ${message}`)
  process.exit(1)
}

let manager
try {
  manager = JSON.parse(readFileSync('package.json', 'utf8'))?.packageManager
} catch {
  fail('Expected a readable, valid package.json at the workspace root.')
}

// Only allow exact npm releases from the registry.
if (typeof manager !== 'string' || !/^npm@(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(manager)) {
  fail('Set packageManager to an exact npm version such as npm@11.17.0.')
}
console.log(manager)
