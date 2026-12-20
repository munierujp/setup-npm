// lockfile-lint does not export a configuration type. Check the options used here.
/**
 * @satisfies {{
 *   path: string,
 *   type: 'npm' | 'yarn',
 *   allowedHosts: string[],
 *   validateHttps: boolean,
 *   emptyHostname: boolean,
 *   validatePackageNames: boolean,
 *   validateIntegrityStrict: boolean
 * }}
 */
const config = {
  path: 'package-lock.json',
  type: 'npm',
  allowedHosts: ['registry.npmjs.org'],
  validateHttps: true,
  emptyHostname: false,
  validatePackageNames: true,
  validateIntegrityStrict: true
}

export default config
