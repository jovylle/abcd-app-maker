import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const marker = 'abcd-open-intent-filter';

let xml;
try {
  xml = readFileSync(manifestPath, 'utf8');
} catch {
  console.error('AndroidManifest.xml not found. Run: npx cap add android && npm run build:mobile');
  process.exit(1);
}

if (xml.includes(marker)) {
  console.log('AndroidManifest already patched for .abcd');
  process.exit(0);
}

const snippet = `
            <!-- ${marker} -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="file" />
                <data android:scheme="content" />
                <data android:mimeType="application/zip" />
                <data android:mimeType="application/x-zip-compressed" />
                <data android:pathPattern=".*\\\\.abcd" />
                <data android:pathPattern=".*\\\\.ABCD" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="application/zip" />
                <data android:mimeType="application/x-zip-compressed" />
            </intent-filter>`;

const anchor = '</activity>';
if (!xml.includes(anchor)) {
  console.error('Could not find MainActivity closing tag in AndroidManifest.xml');
  process.exit(1);
}

xml = xml.replace(anchor, `${snippet}\n        ${anchor}`);
writeFileSync(manifestPath, xml);
console.log('Patched AndroidManifest.xml for .abcd file intents');
