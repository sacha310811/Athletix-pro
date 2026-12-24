import { mkdir, cp, copyFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'www');

await mkdir(out, { recursive: true });

// Every page and script needed after login must exist inside the native WebView.
// In particular, auth.html imports auth.js, and both auth.js and onboarding.js
// import local modules from src/.
const rootFiles = [
  'index.html',
  'auth.html',
  'auth.js',
  'delete-account.html',
  'calendar.js',
  'anatomy-map.js',
  'run.js',
  'exercise-library.json',
  'manifest.webmanifest',
  'athletix-37.svg',
  'athletix-app-38.svg',
  'athletix-pro-logo.svg',
  'sw.js'
];

for (const file of rootFiles) {
  await copyFile(join(root, file), join(out, file));
}

// Preserve the complete ES module tree and its relative import paths.
await cp(join(root, 'src'), join(out, 'src'), {
  recursive: true,
  force: true
});

// Bundle the Capacitor Local Notifications plugin into the native web assets.
const { spawnSync } = await import('node:child_process');
const build = spawnSync('npx', ['esbuild', 'src/modules/notifications/native-bridge.mjs', '--bundle', '--platform=browser', '--format=iife', '--outfile=www/native-notifications.js'], { cwd: root, encoding: 'utf8' });
if (build.status !== 0) throw new Error('Échec de compilation du pont de notifications :\\n' + build.stderr + build.stdout);

console.log(`ATHLETIX PRO web assets copied to ${out}, native notifications bundled.`);
