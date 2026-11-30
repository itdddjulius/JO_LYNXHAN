import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'dist');
const output = path.join(root, '.vercel-static');
for (const asset of ['index.html','app.js','core.js','ai.js','parsers.js','review.js','answer-audit.js','docs.js','style.css','vendor/pdf.worker.min.js']) {
  if (!existsSync(path.join(source,asset))) throw Error(`Required asset missing: ${asset}`);
}
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(source, output, { recursive: true, filter: filename => !/\.php$/i.test(filename) });
writeFileSync(path.join(output,'health.json'), JSON.stringify({status:'ok',application:'LYNXHAN',version:'1.1.0-qa',runtime:'static',evidenceProcessing:'browser-local'})+'\n');
console.log('Built .vercel-static: browser application, no container or PHP source.');
