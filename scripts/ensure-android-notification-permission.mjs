import { readFile, writeFile } from 'node:fs/promises';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let xml = await readFile(manifestPath, 'utf8');
const permission = '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />';
if (!xml.includes('android.permission.SCHEDULE_EXACT_ALARM')) {
  const manifestOpen = xml.match(/<manifest\\b[^>]*>/);
  if (!manifestOpen) throw new Error('Balise manifest Android introuvable.');
  const insertAt = manifestOpen.index + manifestOpen[0].length;
  xml = xml.slice(0, insertAt) + '\\n    ' + permission + xml.slice(insertAt);
  await writeFile(manifestPath, xml);
}
console.log('Permission Android de planification exacte vérifiée.');
