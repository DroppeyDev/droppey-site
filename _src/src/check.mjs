// Usage: node check.mjs <site-directory>  (Node 22 or later, no dependencies)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

if (!process.argv[2]) throw Error('Usage: node check.mjs <site-directory>');
const root = resolve(process.argv[2]);
const origin = 'https://droppey.com';
const files = new Set(readdirSync(root, {recursive:true, withFileTypes:true})
  .filter(e => e.isFile()).map(e => join(e.parentPath, e.name).slice(root.length + 1).split(sep).join('/')));
const ids = new Map(), refs = [], errors = new Set();
const fail = (file, msg) => errors.add(file + ' — ' + msg);
// Optional comma-separated blocklist, supplied privately when running the check.
const excluded = (process.env.SITE_EXCLUDE || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);

for (const prefix of ['', 'pl/']) {
  for (const page of ['', 'droppey-mind/', 'pilot/', 'contact/', 'about/', 'privacy/', 'terms/']) {
    const file = prefix + page + 'index.html';
    if (!files.has(file)) fail(file, 'missing page');
  }
}

for (const file of files) {
  const isText = /\.(html|css|js|json|xml|svg|webmanifest|txt)$/i.test(file);
  const body = isText ? readFileSync(join(root, file), 'utf8') : '';
  if (excluded.some(s => file.toLowerCase().includes(s) || body.toLowerCase().includes(s))) fail(file, 'excluded term');
  const ref = url => refs.push([file, url.trim().replaceAll('&amp;', '&')]);
  const parse = json => {
    try { return JSON.parse(json); }
    catch (e) { fail(file, 'invalid JSON — ' + e.message); }
  };
  if (/\.html$/i.test(file)) {
    const html = body.replace(/<!--[\s\S]*?-->/g, '');
    const lang = /^(pl\/|polityka-prywatnosci\/|warunki\/)/.test(file) ? 'pl' : 'en';
    if (!/^<!doctype html>/i.test(html.trim()) || !/<title>\s*[^<\s]/i.test(html) || !/<\/html>/i.test(html)) fail(file, 'check doctype, title and closing HTML tag');
    const declared = html.match(/<html\b[^>]*\blang=["']([a-z]+)(?:-\w+)?["']/i)?.[1];
    if (declared !== lang) fail(file, 'expected language ' + lang);
    for (const [, json] of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) parse(json);
    const names = new Set();
    ids.set(file, names);
    const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
    for (const [, attr, , value] of markup.matchAll(/\s(id|href|src|poster|srcset|action|content)\s*=\s*(["'])(.*?)\2/gis)) {
      if (attr === 'id') {
        if (!value || /\s/.test(value) || names.has(value)) fail(file, 'invalid or duplicate id ' + value);
        names.add(value);
      } else if (attr === 'srcset') {
        if (!value.startsWith('data:')) for (const item of value.split(',')) ref(item.trim().split(/\s+/)[0]);
      } else if (attr === 'content') {
        const redirect = value.match(/^\d+;\s*url=(.+)$/i);
        if (redirect) ref(redirect[1]);
        else if (value.startsWith(origin + '/')) ref(value);
      } else ref(value);
    }
  }
  // Source CSS is concatenated into assets/ before its relative URLs resolve.
  if (!file.startsWith('_src/') && /\.(css|html)$/i.test(file)) {
    for (const [,url] of body.matchAll(/url\(\s*['"]?([^'"()\s]+)['"]?\s*\)/gi)) ref(url);
  }
  if (file.endsWith('.json')) parse(body);
  if (file.endsWith('.webmanifest')) for (const icon of parse(body)?.icons || []) ref(icon.src || '');
  if (file === 'sitemap.xml') for (const [,url] of body.matchAll(/<loc>(.*?)<\/loc>/g)) ref(url);
}

for (const [file, value] of refs) {
  try {
    if (!value || /^(javascript|file):/i.test(value)) throw Error('empty or invalid link');
    const url = new URL(value, origin + '/' + file);
    if (url.origin !== origin) continue;
    const target = decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '');
    // The standalone digital shadow is deployed separately in the Pages repository.
    if (value === 'https://droppey.com/shadow/' && !files.has(target)) continue;
    if (!files.has(target) || !statSync(join(root, target)).size) throw Error('missing or empty file');
    const hash = decodeURIComponent(url.hash.slice(1));
    if (hash && ids.has(target) && !ids.get(target).has(hash)) throw Error('missing anchor');
  } catch (e) { fail(file, e.message + ' (' + value + ')'); }
}
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
} else {
  console.log('Checked ' + ids.size + ' HTML files and ' + refs.length + ' references across English and Polish.');
}
