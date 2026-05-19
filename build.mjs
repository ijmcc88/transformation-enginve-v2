import fs from 'fs';
import path from 'path';

const root = process.cwd();
const dist = path.join(root, 'dist');
if (fs.existsSync(dist)) fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of ['index.html', 'app.js', 'engine.mjs', 'styles.css', 'manifest.webmanifest', 'icon.svg', 'sw.js']) {
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
}

console.log('Transformation Engine v2 static build complete: dist/');
