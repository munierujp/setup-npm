import { readFileSync } from 'node:fs';
function requestedVersion() {
    const input = process.env['NPM_VERSION_INPUT'];
    if (input)
        return input;
    const file = process.env['PACKAGE_JSON_FILE'] || 'package.json';
    const manifest = JSON.parse(readFileSync(file, 'utf8'));
    const packageManager = typeof manifest === 'object' && manifest !== null && 'packageManager' in manifest
        ? manifest.packageManager
        : undefined;
    if (typeof packageManager !== 'string' || !packageManager.startsWith('npm@')) {
        throw new Error('Set packageManager to npm@X.Y.Z or provide the npm-version input.');
    }
    return packageManager.slice(4);
}
try {
    const version = requestedVersion();
    // Accept only exact registry releases. Never pass a URL, tag or range to npm.
    if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
        throw new Error('Expected an exact npm version such as 11.17.0.');
    }
    console.log(version);
}
catch (error) {
    console.error('setup-npm:', error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
