#!/usr/bin/env node
/*
 * Organize the RUET CSE Fest 2K27 GZCTF export into per-challenge folders.
 *
 *   node organize.js            # copy attachments (originals stay in "Challenge Assets")
 *   node organize.js --move     # move attachments instead of copying
 *
 * Writes challenges/<Category>/<id>-<Title>/{README.md,challenge.json,files/},
 * INDEX.md, notices.md and data/archive.json (what the website shows).
 *
 * Safe to re-run: it skips attachments already in place with the right size and
 * keeps everything under "## My solution / flag" in each README.
 *
 * PRIVACY: nothing about teams or players is written (no scores, ranks, solve
 * times, bloods, names or tokens). Only per-challenge public info and the
 * organizers' announcements.
 *
 * SAFETY: attachments are only copied/moved byte-for-byte. Nothing is ever
 * extracted, opened or executed (67-Malware-1 Stage1.zip is live malware).
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const JSON_FILE = path.join(ROOT, 'ruet_ctf_all_challenges.json');
const ASSETS_DIR = path.join(ROOT, 'Challenge Assets');
const OUT_DIR = path.join(ROOT, 'challenges');
const SITE = 'https://ctfruetcsefest2k27.site';
const MOVE = process.argv.includes('--move');
const SOLUTION_HEADING = '## My solution / flag';

// Known live malware: warned about, and kept out of git (see .gitignore).
const LIVE_MALWARE_IDS = new Set([67]);
// GitHub refuses files over 100 MB; such attachments stay local only.
const MAX_REPO_BYTES = 95 * 1024 * 1024;
// Per-team fields in a challenge's export that must not be published.
const TEAM_FIELDS = ['attempts'];

const data = JSON.parse(fs.readFileSync(JSON_FILE, 'utf8'));
const challenges = data.challenges;

// ---------- helpers ----------
const safeName = s => s.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/_+/g, '_').replace(/^[_.]+|[_.]+$/g, '');
const fmtTime = ms => new Date(ms).toLocaleString('en-GB', {
  timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hour12: false,
}) + ' (BDT)';
const fmtSize = n => n == null ? '?' : n >= 1 << 20 ? (n / (1 << 20)).toFixed(1) + ' MiB' : (n / 1024).toFixed(1) + ' KiB';
const mdCell = s => String(s).replace(/\|/g, '\\|');
const relLink = p => p.split(path.sep).map(encodeURIComponent).join('/');
const posix = p => p.split(path.sep).join('/');
const isMalware = ch => LIVE_MALWARE_IDS.has(ch.id) || /actual malware|live malware/i.test(ch.content || '');

// Organizer announcements only: blood notices name teams, so they are dropped.
const announcements = (data.notices || [])
  .filter(n => n.type === 'Normal' || n.type === 'NewChallenge')
  .sort((a, b) => a.time - b.time)
  .map(n => ({ time: n.time, type: n.type, text: (n.values || []).join(' ') }));
const noticesFor = ch => announcements.filter(n =>
  n.text.toLowerCase().includes(ch.title.toLowerCase()) && n.type === 'Normal');

// Index local assets by "<id>-" prefix.
const assetsById = new Map();
if (fs.existsSync(ASSETS_DIR)) {
  for (const f of fs.readdirSync(ASSETS_DIR)) {
    const m = /^(\d+)-/.exec(f);
    if (!m) continue;
    const id = Number(m[1]);
    if (!assetsById.has(id)) assetsById.set(id, []);
    assetsById.get(id).push(f);
  }
}

function originalFilename(ch, localName) {
  const url = ch.context && ch.context.url;
  if (url) {
    const base = decodeURIComponent(url.split('/').pop()).trim();
    if (base) return base;
  }
  const i = localName.indexOf('--');
  return i >= 0 ? localName.slice(i + 2) : localName;
}

// ---------- per challenge ----------
fs.mkdirSync(OUT_DIR, { recursive: true });
const rows = [];
const problems = [];

for (const ch of challenges) {
  const category = ch.category || ch._category || 'Uncategorized';
  const dirRel = path.join('challenges', safeName(category), `${ch.id}-${safeName(ch.title)}`);
  const dir = path.join(ROOT, dirRel);
  const filesDir = path.join(dir, 'files');
  fs.mkdirSync(dir, { recursive: true });

  // challenge.json (minus per-team fields)
  const pub = { ...ch };
  for (const k of TEAM_FIELDS) delete pub[k];
  fs.writeFileSync(path.join(dir, 'challenge.json'), JSON.stringify(pub, null, 2) + '\n');

  // attachment
  const url = ch.context && ch.context.url;
  let status = 'none';     // 'ok' | 'missing' | 'none'
  let localFile = null;
  if (url) {
    const cands = assetsById.get(ch.id) || [];
    const origName = originalFilename(ch, cands[0] || '');
    const dest = path.join(filesDir, origName);
    localFile = origName;
    if (cands.length) {
      fs.mkdirSync(filesDir, { recursive: true });
      const src = path.join(ASSETS_DIR, cands[0]);
      const srcSize = fs.statSync(src).size;
      const already = fs.existsSync(dest) && fs.statSync(dest).size === srcSize;
      if (MOVE) {
        if (already) fs.unlinkSync(src); else fs.renameSync(src, dest);
      } else if (!already) {
        fs.copyFileSync(src, dest); // raw byte copy, never opened/extracted
      }
      if (cands.length > 1) problems.push(`#${ch.id} ${ch.title}: several assets match, used ${cands[0]} (others: ${cands.slice(1).join(', ')})`);
      if (ch.context.fileSize != null && srcSize !== ch.context.fileSize)
        problems.push(`#${ch.id} ${ch.title}: size ${srcSize} != expected ${ch.context.fileSize}`);
      status = 'ok';
    } else if (fs.existsSync(dest)) {
      status = 'ok';
    } else {
      status = 'missing';
      problems.push(`#${ch.id} ${ch.title}: attachment MISSING (${origName})`);
    }
  }

  let excludedWhy = null;
  if (status === 'ok') {
    if (LIVE_MALWARE_IDS.has(ch.id)) excludedWhy = 'live malware';
    else if ((ch.context.fileSize || 0) > MAX_REPO_BYTES) excludedWhy = 'over GitHub\'s 100 MB limit';
  }

  // README.md (keep whatever was written under the solution heading)
  const readmePath = path.join(dir, 'README.md');
  let solution = `${SOLUTION_HEADING}\n\n`;
  if (fs.existsSync(readmePath)) {
    const old = fs.readFileSync(readmePath, 'utf8');
    const i = old.indexOf(SOLUTION_HEADING);
    if (i >= 0) solution = old.slice(i);
  }

  const L = [];
  L.push(`# ${ch.title}`, '');
  L.push('| Field | Value |', '|---|---|');
  L.push(`| ID | ${ch.id} |`);
  L.push(`| Category | ${mdCell(category)} |`);
  L.push(`| Points | ${ch.score} |`);
  L.push(`| Type | ${ch.type} |`);
  L.push(`| Solves during the event | ${ch._solved ?? '?'} |`);
  L.push('');

  if (isMalware(ch)) {
    L.push('> [!CAUTION]', '> **LIVE MALWARE.** The attachment is a real malware sample. Do not extract or run it outside an isolated analysis VM.', '');
  }
  if (ch.type === 'DynamicContainer') {
    L.push('> [!NOTE]', '> This was a **DynamicContainer** challenge: the live instance ran on the CTF platform and is gone now that the competition has ended. Only the description and any handout remain.', '');
  }
  for (const n of noticesFor(ch)) L.push('> [!IMPORTANT]', `> Organizer notice (${fmtTime(n.time)}): ${n.text}`, '');

  L.push('## Description', '', (ch.content || '_No description._').trim(), '');

  L.push('## Hints', '');
  if (ch.hints && ch.hints.length) ch.hints.forEach(h => L.push(`- ${h}`));
  else L.push('_None._');
  L.push('');

  L.push('## Attachment', '');
  if (status === 'none') {
    L.push('_No attachment._');
  } else if (status === 'ok') {
    L.push(`- Local: [files/${localFile}](${relLink(path.join('files', localFile))}) (${fmtSize(ch.context.fileSize)})`);
    L.push(`- Original URL: <${SITE}${url.trim()}>`);
    if (excludedWhy) L.push(`- 🚫 **Not in the git repo** (${excludedWhy}): the file exists only in a local copy of this archive.`);
  } else {
    L.push(`- ⚠️ **MISSING locally**: \`${localFile}\` (${fmtSize(ch.context.fileSize)}) was not found in "Challenge Assets".`);
    L.push(`- Original URL: <${SITE}${url.trim()}>`);
  }
  L.push('');
  L.push(solution.trimEnd(), '');
  fs.writeFileSync(readmePath, L.join('\n'));

  rows.push({ ch, category, dirRel, status, localFile, excludedWhy });
}

// ---------- data/archive.json (public: challenges + announcements only) ----------
{
  const g = data.game || {};
  const archive = {
    site: SITE,
    game: { title: g.title, start: g.start, end: g.end },
    challenges: rows.map(r => ({
      id: r.ch.id, title: r.ch.title, category: r.category, score: r.ch.score, type: r.ch.type,
      solves: r.ch._solved, content: r.ch.content, hints: r.ch.hints || [],
      dir: posix(r.dirRel),
      file: r.status === 'none' ? null : {
        name: r.localFile, size: r.ch.context.fileSize, url: SITE + r.ch.context.url.trim(),
        status: r.status === 'missing' ? 'missing' : r.excludedWhy ? 'excluded' : 'ok',
        why: r.excludedWhy || undefined,
        image: /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(r.localFile || ''),
      },
      malware: isMalware(r.ch),
      notices: noticesFor(r.ch),
    })),
  };
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'archive.json'), JSON.stringify(archive, null, 1) + '\n');
}

// ---------- INDEX.md ----------
const catOrder = ['Web', 'Pwn', 'Reverse', 'Crypto', 'Forensics', 'OSINT', 'Misc', 'Hardware', 'Mobile'];
const cats = [...new Set(rows.map(r => r.category))].sort((a, b) => {
  const ia = catOrder.indexOf(a), ib = catOrder.indexOf(b);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
});
const I = [];
I.push(`# ${data.game ? data.game.title : 'CTF'} — Challenge Index`, '');
I.push('**Solves** = how many teams solved it during the event. Attachment: 📎 present, 🚫 kept out of git, ⚠️ missing, — none. 🐳 = live instance (offline now).', '');
I.push('See also: [notices.md](notices.md)', '');
for (const cat of cats) {
  const rs = rows.filter(r => r.category === cat).sort((a, b) => a.ch.score - b.ch.score || a.ch.title.localeCompare(b.ch.title));
  I.push(`## ${cat} (${rs.length})`, '');
  I.push('| ID | Title | Points | Solves | Att. | README |', '|---:|---|---:|---:|:-:|---|');
  for (const r of rs) {
    const att = r.excludedWhy ? '🚫 local only' : r.status === 'ok' ? '📎' : r.status === 'missing' ? '⚠️ missing' : '—';
    const dyn = r.ch.type === 'DynamicContainer' ? ' 🐳' : '';
    I.push(`| ${r.ch.id} | ${mdCell(r.ch.title)}${dyn} | ${r.ch.score} | ${r.ch._solved ?? '?'} | ${att} | [README](${relLink(path.join(r.dirRel, 'README.md'))}) |`);
  }
  I.push('');
}
fs.writeFileSync(path.join(ROOT, 'INDEX.md'), I.join('\n'));

// ---------- notices.md (organizer announcements only) ----------
const N = ['# Announcements', '', 'Organizer announcements during the event, Bangladesh time (UTC+6), oldest first.', ''];
for (const n of announcements) {
  N.push(`- \`${fmtTime(n.time)}\` — ${n.type === 'NewChallenge' ? `New challenge released: **${n.text}**` : n.text.replace(/\n/g, ' ')}`);
}
fs.writeFileSync(path.join(ROOT, 'notices.md'), N.join('\n') + '\n');

// ---------- report ----------
const by = s => rows.filter(r => r.status === s).length;
console.log(`Organized ${rows.length} challenges into ${path.relative(ROOT, OUT_DIR)}/ (${MOVE ? 'moved' : 'copied'} attachments)`);
console.log(`  attachments present: ${by('ok')}, missing: ${by('missing')}, none: ${by('none')}`);
console.log(`  announcements: ${announcements.length}`);
if (problems.length) { console.log('Problems:'); problems.forEach(p => console.log('  - ' + p)); }
const unused = [...assetsById.keys()].filter(id => !challenges.some(c => c.id === id));
if (unused.length) console.log('Assets with no matching challenge id: ' + unused.join(', '));
