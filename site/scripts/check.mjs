import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
const routes=['index.html','projects/unidex/index.html','projects/beginnerchef/index.html','projects/g33k/index.html','404.html'];
let links=0;
for(const route of routes){
 const html=fs.readFileSync(path.join(root,route),'utf8');
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`${route}: exactly one primary heading`);
 assert(html.includes('name="description"'),`${route}: description`);
 for(const match of html.matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g)){
  const local=match[1];let dest=path.join(root,local);if(fs.existsSync(dest)&&fs.statSync(dest).isDirectory())dest=path.join(dest,'index.html');
  assert(fs.existsSync(dest),`${route}: missing ${local}`);links++;
 }
 assert(!/undefined|\[object Object\]/.test(html),`${route}: unresolved template values`);
}
const pdf=fs.readFileSync(path.join(root,'assets/prabhat-raghuvanshi-resume.pdf'));
assert(pdf.subarray(0,4).toString()==='%PDF','Resume is a valid PDF file');
console.log(`Passed: ${routes.length} pages, ${links} internal asset/link references, headings, metadata, and resume file.`);
