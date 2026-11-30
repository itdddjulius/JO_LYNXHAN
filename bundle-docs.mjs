import fs from 'node:fs';
const names=['README.md','USER-GUIDE.md','FUNCTIONS.md','TESTS.md','NEWS.md'];
fs.writeFileSync('dist/docs.js','globalThis.LYNX_DOCS=Object.freeze('+JSON.stringify(Object.fromEntries(names.map(n=>[n,fs.readFileSync('dist/'+n,'utf8')])))+');');
