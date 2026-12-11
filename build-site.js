#!/usr/bin/env node
/*
 * Build index.html (the archive website) from committed files only:
 *   data/archive.json                         written by organize.js
 *   challenges/<Cat>/<id>-<Title>/writeup.md  the writeup, if this file exists, otherwise
 *   challenges/<Cat>/<id>-<Title>/README.md   everything under "## My solution / flag"
 *   site/template.html                        the page
 *
 *   node build-site.js
 *
 * Flags: put a line like   **Flag:** `RUETCTF{...}`   in the writeup. The site
 * blurs it until clicked, and stores only its SHA-256 for the "Check a flag" box.
 *
 * Runs in GitHub Actions on every push, so adding a writeup and pushing is
 * enough to update the live site.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const REPO = process.env.GITHUB_REPOSITORY || 'rif-x43/ruet-ctf-2k27-archive';
const HEADING = '## My solution / flag';
const FLAG_LINE = /flag\W{0,6}:\W{0,4}`([^`\n]+)`/i;
const FLAG_ANY = /\bRUETCTF\{[^}\s]+\}/;

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'archive.json'), 'utf8'));
data.repo = REPO;

let writeups = 0, flags = 0;
for (const c of data.challenges) {
  const dir = path.join(ROOT, ...c.dir.split('/'));
  let text = '';
  const wf = path.join(dir, 'writeup.md');
  if (fs.existsSync(wf)) text = fs.readFileSync(wf, 'utf8').trim();
  else if (fs.existsSync(path.join(dir, 'README.md'))) {
    const r = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
    const i = r.indexOf(HEADING);
    if (i >= 0) text = r.slice(i + HEADING.length).trim();
  }
  if (!text) continue;
  c.writeup = text; writeups++;
  const m = text.match(FLAG_LINE) || text.match(FLAG_ANY);
  const flag = m && (m[1] || m[0]).trim();
  if (flag) { c.flagHash = crypto.createHash('sha256').update(flag).digest('hex'); flags++; }
}

const json = JSON.stringify(data).replace(/</g, '\\u003c');
const tpl = fs.readFileSync(path.join(ROOT, 'site', 'template.html'), 'utf8');
if (!tpl.includes('__DATA__')) throw new Error('site/template.html has no __DATA__ placeholder');
fs.writeFileSync(path.join(ROOT, 'index.html'), tpl.replace('__DATA__', () => json));
console.log(`index.html built: ${data.challenges.length} challenges, ${writeups} writeups, ${flags} flags`);
