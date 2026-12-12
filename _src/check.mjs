import {readFileSync,readdirSync,existsSync} from "node:fs";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {fileURLToPath} from "node:url";
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=path=>readFileSync(path,'utf8');
const inventory=readdirSync('.',{recursive:true,withFileTypes:true}).filter(item=>item.isFile()).map(item=>(item.parentPath+'/'+item.name).replace(/^\.\//,'').replaceAll('\\','/')).filter(p=>!p.startsWith('.git/'));
const allowed=/^(?:\.gitignore|\.nojekyll|CNAME|README\.md|robots\.txt|llms\.txt|sitemap\.xml|site\.webmanifest|apple-touch-icon\.png|icon-(maskable-)?(192|512)\.png|favicon\.(ico|svg)|(?:[a-z0-9-]+\/)*index\.html|404\.html|_src\/(build\.mjs|check\.mjs|legal\.json)|assets\/(job-record\.json|pilot-checklist\.csv|css\/site\.css|js\/(site|shadow)\.js|fonts\/(syne|dmsans|spacemono)-latin(-ext)?\.woff2|img\/((droppey|wordmark)\.svg|og\.jpg|(aerial|detail|runner)\.webp)))$/;
for(const f of inventory)assert(allowed.test(f),'Unexpected file in release. Remove local files before publishing.');
assert.equal(read('CNAME').trim(),'droppey.com');
let links=0;
for(const file of inventory){
 if(!/\.(html|css|js|json|xml|txt|svg|csv|webmanifest)$/.test(file))continue;
 const src=read(file);
 assert(!/(?:\.env\b|BEGIN [\w ]*PRIVATE KEY|github_pat_|ghp_[A-Za-z0-9]{30}|AKIA[A-Z0-9]{16}|mongodb\+srv:|process\.env|\/vault\/|\/documents\/v3)/i.test(src),file);
 if(file.endsWith('html')&&!src.includes('http-equiv="refresh"')){
  assert.equal((src.match(/<h1>/g)||[]).length,1,file);
  const ids=[...src.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,file);
  assert(src.includes('<meta name="description"'),file);
 }
 for(const [,url] of src.matchAll(/(?:href="|src="|url\(['"]?)([\/#][^"') ]*)/g)){
  const [part,id]=url.split('#');
  const path=part.split('?')[0];
  const target=path?path.slice(1)+(path.endsWith('/')?'index.html':''):file;
  assert(existsSync(target),file+' → '+url);
  if(id)assert(read(target).includes('id="'+id+'"'),file+' → '+url);
  links++;
 }
}
for(const path of ['assets/css/site.css','assets/js/shadow.js','_src/build.mjs']){
  const content=read(path);
  assert(!/(?:DM Sans|Space Mono|dmsans|spacemono|monospace)/i.test(content),path);
  assert(/syne/i.test(content),path);
}
const js=read('assets/js/site.js');
const estimate=runInNewContext(js.slice(js.indexOf('function estimate'),js.indexOf('const roi='))+';estimate');
const base=estimate(100,22,6,50,48,4000);
assert.deepEqual([base.hours,base.gross,base.net,base.roi],[110,5280,1280,32]);
assert.equal(estimate(0,22,6,50,48,4000).roi,-100);
for(const page of read('sitemap.xml').matchAll(/<loc>https:\/\/droppey.com\/([^<]*)<\/loc>/g))assert(existsSync(page[1]+'index.html'));
console.log('Passed',inventory.length,'files and',links,'local links and references. Calculator tests passed.');
