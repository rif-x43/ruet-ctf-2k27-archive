#!/usr/bin/env node
/*
 * Step 2 of 2: build the site and the indexes from committed files, plus the
 * private flags.txt when it is present.
 *
 *   npm run build                  (node scripts/build-site.js)
 *
 * Reads   data/archive.json                         written by organize.js
 *         challenges/<Cat>/<id>-<Title>/writeup.md  the writeup (optional)
 *            …or README.md, everything under "## My solution / flag"
 *         flags.txt          the PRIVATE answer key, gitignored, never committed.
 *                            One line per challenge:  <id> | <title> | <flag>
 *                            The first local build creates it with every
 *                            challenge listed; later builds append new ones.
 *         data/flags.json    salted PBKDF2 hashes of those flags (committed), so
 *                            the release build on GitHub works without flags.txt
 *         site/template.html the page
 * Writes  index.html, INDEX.md, ANNOUNCEMENTS.md, and data/flags.json when
 *         flags.txt is present
 *
 * Flags never leave this machine. The site gets only a slow, salted hash per
 * challenge: enough to check a submitted flag, useless for recovering it.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const REPO = process.env.GITHUB_REPOSITORY || 'rif-x43/ruet-ctf-2k27-archive';
const HEADING = '## My solution / flag';
const FLAG_LINE = /flag\W{0,6}:\W{0,4}`([^`\n]+)`/i;
const FLAG_ANY = /\bRUETCTF\{[^}\s]+\}/;
const ORDER = ['Web', 'Pwn', 'Reverse', 'Crypto', 'Forensics', 'OSINT', 'Misc', 'Hardware', 'Mobile'];

const read = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
const data = JSON.parse(read(path.join(ROOT, 'data', 'archive.json')));
data.repo = REPO;

// ---------- the private answer key ----------
// Keep KDF in step with the checker in site/template.html.
const KDF = { iter: 150000, salt: 'ruet-ctf-2k27:' };
data.kdf = KDF;
const hashFlag = (id, flag) => crypto.pbkdf2Sync(flag, KDF.salt + id, KDF.iter, 32, 'sha256').toString('hex');
const FLAGS_TXT = path.join(ROOT, 'flags.txt');
const FLAGS_JSON = path.join(ROOT, 'data', 'flags.json');
const rank = c => (ORDER.indexOf(c) + 1) || 99;
const keyLine = c => `${String(c.id).padEnd(4)}| ${c.title.replace(/\|/g, '/')} | `;
let keyText = read(FLAGS_TXT);
if (keyText === null && !process.env.CI) {
  const out = [
    '# PRIVATE answer key. It is gitignored: never commit or share this file.',
    '# Put each flag after the last "|", then run: npm run build',
    '# Only salted hashes reach the site (data/flags.json). Leave a flag blank if you do not have it.',
  ];
  for (const c of [...data.challenges].sort((a, b) => rank(a.category) - rank(b.category) || a.id - b.id)) {
    if (out.at(-1) !== `# ${c.category}` && !out.includes(`# ${c.category}`)) out.push('', `# ${c.category}`);
    out.push(keyLine(c));
  }
  fs.writeFileSync(FLAGS_TXT, out.join('\n') + '\n');
  keyText = read(FLAGS_TXT);
  console.log('Created flags.txt with every challenge: fill in the flags, then build again');
}
const secret = new Map();
if (keyText !== null) {
  for (const line of keyText.split(/\r?\n/)) {
    const m = line.match(/^\s*(\d+)\s*\|[^|]*\|(.*)$/);
    if (m && m[2].trim()) secret.set(Number(m[1]), m[2].trim());
  }
  const listed = new Set([...keyText.matchAll(/^\s*(\d+)\s*\|/gm)].map(m => Number(m[1])));
  const missing = data.challenges.filter(c => !listed.has(c.id));
  if (missing.length) fs.appendFileSync(FLAGS_TXT, (keyText.endsWith('\n') ? '' : '\n') + '\n# Added later\n' + missing.map(keyLine).join('\n') + '\n');
}
const stored = keyText === null ? JSON.parse(read(FLAGS_JSON) || '{}') : {};

// ---------- writeups and flags ----------
let writeups = 0, flags = 0;
for (const c of data.challenges) {
  const au = (c.content || '').match(/\*{0,2}authors?\*{0,2}\s*:\s*\**\s*`?([^`\n*]+)`?/i);
  if (au) c.author = au[1].trim();
  const dir = path.join(ROOT, ...c.dir.split('/'));
  let text = (read(path.join(dir, 'writeup.md')) || '').trim();
  if (!text) {
    const r = read(path.join(dir, 'README.md')) || '';
    const i = r.indexOf(HEADING);
    if (i >= 0) text = r.slice(i + HEADING.length).trim();
  }
  if (text) { c.writeup = text; writeups++; }
  let flag = secret.get(c.id) || '';
  if (!flag && text) { const m = text.match(FLAG_LINE) || text.match(FLAG_ANY); flag = m ? (m[1] || m[0]).trim() : ''; }
  if (flag) c.flagHash = hashFlag(c.id, flag);
  else if (stored[c.id]) c.flagHash = stored[c.id];
  if (c.flagHash) flags++;
}
if (keyText !== null) {
  const out = Object.fromEntries(data.challenges.filter(c => c.flagHash).map(c => [c.id, c.flagHash]));
  fs.writeFileSync(FLAGS_JSON, JSON.stringify(out, null, 2) + '\n');
}

// ---------- index.html ----------
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const tpl = read(path.join(ROOT, 'site', 'template.html'));
if (!tpl || !tpl.includes('__DATA__')) throw new Error('site/template.html is missing or has no __DATA__ placeholder');
fs.writeFileSync(path.join(ROOT, 'index.html'), tpl.replace('__DATA__', () => json));

// ---------- INDEX.md ----------
const cell = s => String(s).replace(/\|/g, '\\|');
const link = p => p.split('/').map(encodeURIComponent).join('/');
const cats = [...new Set(data.challenges.map(c => c.category))]
  .sort((a, b) => ((ORDER.indexOf(a) + 1) || 99) - ((ORDER.indexOf(b) + 1) || 99));
const I = [
  `# ${data.game.title} — Challenge index`, '',
  `${data.challenges.length} challenges · ${writeups} writeups · [browse the site](https://${REPO.split('/')[0]}.github.io/${REPO.split('/')[1]}/) · [announcements](ANNOUNCEMENTS.md)`, '',
  '**Solves**: teams that solved it during the event. **File**: 📎 in the repo, 🚫 not hosted, ⚠️ missing. 🐳: needed a live server, now offline. **Writeup**: 📝 available, 🚩 flag only.', '',
  cats.map(c => `[${c}](#${c.toLowerCase()})`).join(' · '), '',
];
for (const cat of cats) {
  const rs = data.challenges.filter(c => c.category === cat).sort((a, b) => a.score - b.score || a.title.localeCompare(b.title));
  I.push(`## ${cat}`, '', '| ID | Challenge | Author | Points | Solves | File | Writeup |', '|---:|---|---|---:|---:|:-:|:-:|');
  for (const c of rs) {
    const f = !c.file ? '' : c.file.status === 'ok' ? '📎' : c.file.status === 'excluded' ? '🚫' : '⚠️';
    const w = c.writeup ? '📝' : c.flagHash ? '🚩' : '';
    I.push(`| ${c.id} | [${cell(c.title)}](${link(c.dir)}/README.md)${c.type === 'DynamicContainer' ? ' 🐳' : ''} | ${cell(c.author || '')} | ${c.score} | ${c.solves ?? '?'} | ${f} | ${w} |`);
  }
  I.push('');
}
fs.writeFileSync(path.join(ROOT, 'INDEX.md'), I.join('\n'));

// ---------- ANNOUNCEMENTS.md ----------
const t = ms => new Date(ms).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const A = ['# Announcements', '', 'Organizer announcements during the event, Bangladesh time (UTC+6), oldest first.', ''];
for (const n of data.announcements || []) {
  A.push(`- \`${t(n.time)}\` — ${n.type === 'NewChallenge' ? `New challenge released: **${n.text}**` : n.text.replace(/\n/g, ' ')}`);
}
fs.writeFileSync(path.join(ROOT, 'ANNOUNCEMENTS.md'), A.join('\n') + '\n');

console.log(`Built index.html, INDEX.md, ANNOUNCEMENTS.md: ${data.challenges.length} challenges, ${writeups} writeups, ${flags} flags`);
