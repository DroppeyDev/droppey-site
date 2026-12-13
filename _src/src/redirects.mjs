import { mkdirSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

// All former public routes, including deep links from the previous site build.
const aliases = [
  ['droppey-mind/#droplets', 'autonomous-workers robot'],
  ['#fleet', 'fleet'],
  ['droppey-mind/#rules', 'doctrine safety field-notes/why-a-robot-waits'],
  ['droppey-mind/#see-it', 'digital-shadow'],
  ['droppey-mind/', 'merchants industries solutions docs docs/integration docs/pilot docs/job-record blog field-notes field-notes/arrival-is-not-receipt led-dictionary'],
  ['droppey-mind/', 'autonomous-workforce-os bundled-monthly-is-the-model corridor-is-the-new-sidewalk invisible-cost-hotel-corridor one-brain-five-bodies what-is-autonomous-workforce-os why-wroclaw wroclaw-doctrine'.split(' ').map(s => 'blog/' + s).join(' ')],
  ['pilot/', 'early-access join pilot-programme roi-calculator'],
  ['about/', 'investors careers press press-kit society wroclaw field-notes/preview-on-the-smell-of-the-city'],
  ['', 'status live dashboard track delivery'],
  ['privacy/', 'legal/privacy legal/cookies'],
  ['terms/', 'legal/terms'],
  ['pl/privacy/', 'polityka-prywatnosci'],
  ['pl/terms/', 'warunki']
];

export function redirects(dest) {
  let count = 0;
  for (const prefix of ['', 'pl/']) {
    for (const [target, sources] of aliases) {
      const [path, hash = ''] = target.split('#');
      const folder = path.startsWith('pl/') ? path : prefix + path;
      const fragment = hash ? '#' + hash : '';
      const pl = folder.startsWith('pl/');
      for (const source of sources.split(' ')) {
        const from = prefix + source;
        const local = posix.relative('/' + from, '/' + folder + 'index.html') + fragment;
        const online = posix.relative('/' + from, '/' + folder).replace(/\/?$/, '/') + fragment;
        const dir = join(dest, from);
        mkdirSync(dir, {recursive: true});
        writeFileSync(join(dir, 'index.html'), `<!doctype html>
<html lang="${pl ? 'pl' : 'en'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${posix.relative('/'+from,'/assets/fonts/fonts.css')}"><meta name="robots" content="noindex"><title>Droppey</title>
<link rel="canonical" href="https://droppey.com/${folder}">
<script>location.replace(location.protocol === "file:" ? "${local}" : "${online}")</script>
<noscript><meta http-equiv="refresh" content="0;url=${local}"></noscript>
</head><body style="color:#fff;background:#0a0a0a;font:1rem Syne,sans-serif">
<a href="${local}" style="color:inherit">${pl ? 'Przejdź do Droppey' : 'Continue to Droppey'}</a>
</body></html>\n`);
        count++;
      }
    }
  }
  return count;
}
