import {readFileSync,readdirSync,existsSync} from "node:fs";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=path=>readFileSync(path,'utf8');
const inventory=readdirSync('.',{recursive:true,withFileTypes:true}).filter(item=>item.isFile()).map(item=>(item.parentPath+'/'+item.name).replace(/^\.\//,'').replaceAll('\\','/')).filter(p=>!p.startsWith('.git/'));
const allowed=/^(?:\.gitignore|\.nojekyll|CNAME|README\.md|robots\.txt|llms\.txt|sitemap\.xml|site\.webmanifest|apple-touch-icon\.png|icon-(maskable-)?(192|512)\.png|favicon\.(ico|svg)|(?:[a-z0-9-]+\/)*index\.html|404\.html|_src\/(build\.mjs|schematic\.mjs|check\.mjs|legal\.json)|assets\/(job-record(-pl)?\.json|pilot-checklist(-pl)?\.csv|css\/site\.css|js\/site\.js|fonts\/syne-latin(-ext)?\.woff2|img\/(wordmark\.svg|overview\.png)))$/;
for(const f of inventory)assert(allowed.test(f),'Unexpected release file '+f);
assert.equal(read('CNAME').trim(),'droppey.com');
let links=0,pairs=0;
for(const file of inventory){
 if(!/\.(html|css|js|json|xml|txt|svg|csv|webmanifest)$/.test(file))continue;
 const src=read(file);
 assert(!/(?:\.env\b|BEGIN [\w ]*PRIVATE KEY|github_pat_|ghp_[A-Za-z0-9]{30}|AKIA[A-Z0-9]{16}|mongodb\+srv:|process\.env|\/vault\/|\/documents\/v3)/i.test(src),file);
 if(file.endsWith('html')&&!src.includes('http-equiv="refresh"')){
  assert.equal((src.match(/<h1>/g)||[]).length,1,file);
  const ids=[...src.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,file);
  assert(src.includes('<meta name="description"'),file);
  assert(!/field notes|roi calculator|merchants|manufacturing|hospitality|healthcare|airports|\.webp|scaleX\(-1\)|DROPPƎY/i.test(src),file);
  assert(src.includes('>DROPPEY</span>'),file);
  if(!file.startsWith('pl/')&&file!=='404.html'){
    const path='/'+file.slice(0,-10),other=read('pl/'+file);
    assert(src.includes('data-language href="/pl'+path+'"'),file);
    assert(other.includes('data-language href="'+path+'"'),file);
    assert(other.includes('<html lang="pl" translate="no">'));
    assert(other.includes('<meta name="google" content="notranslate">'));
    for(const entry of ['pilot','contact'])assert(other.includes('class="mobile" href="/pl/'+entry+'/"'),file);
    const layout=html=>html.match(/<\/?[a-z0-9]+\b[^>]*>/gi).map(token=>token.split(/[ >]/)[0]);
    assert.deepEqual(layout(src),layout(other),file);pairs++;
  }
  if(src.includes('class="scheme"')){
    for(const name of ['MiR250','LD-250','OTTO 100'])assert(src.includes(name));
    assert.equal((src.match(/data-index=/g)||[]).length,4);
  }
  if(!file.includes('delivery/'))assert(!src.includes('/delivery/'));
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
assert(!/merchants|roi-calculator|field-notes|delivery/.test(read('sitemap.xml')));
assert(!/DM Sans|Space Mono|monospace|dmsans|spacemono/i.test(read('assets/css/site.css')));
for(const page of read('sitemap.xml').matchAll(/<loc>https:\/\/droppey.com\/([^<]*)<\/loc>/g))assert(existsSync(page[1]+'index.html'));
console.log('Passed',inventory.length,'files,',pairs,'language pairs and',links,'local links.');
