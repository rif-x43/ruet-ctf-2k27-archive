# RUET CSE Fest 2K27 CTF — Archive

All 81 challenges from the RUET CSE Fest 2K27 Capture The Flag, kept for practice.

**[Open the practice site →](https://rif-x43.github.io/ruet-ctf-2k27-archive/)**  ·  [Challenge index](INDEX.md)  ·  [Announcements](ANNOUNCEMENTS.md)

Web · Pwn · Reverse · Crypto · Forensics · OSINT · Misc · Hardware · Mobile

## Credits

The challenges belong to their authors and the event's organisers. This is an unofficial archive.

- **Organised by** the Department of CSE, RUET, in association with RUET Cyber Security Club
- **Presented by** Pubali Bank PLC
- **Challenge authors:** AVENGERS · ANT_MAN · CAPTAIN_AMERICA · DOCTOR_STRANGE · HAWKEYE · HULK · IRON_MAN · LOKI · NICK_FURY · SPIDER_MAN · STAR_LORD · THOR · VISION

Each challenge names its author in its README.

## Layout

```
challenges/<Category>/<id>-<Title>/   README.md · challenge.json · files/ · writeup.md
site/        the practice site's source
scripts/     organize.js (export → archive) · build-site.js (archive → site + indexes)
data/        archive.json, the data everything is built from · flags.json, hashed answer key
```

## Writeups and flags

Add a `writeup.md` to a challenge folder for a writeup.

Flags go in `flags.txt` at the repo root, one line per challenge (`id | title | flag`). It is gitignored and stays on your machine. The first `npm run build` creates it with every challenge listed. The build commits only salted PBKDF2 hashes (`data/flags.json`), so the site can check a submitted flag without containing it. Then:

```
npm run build      # refresh index.html and INDEX.md
git push           # save to main
npm run release    # publish: the site deploys from the release branch only
```

## Not included

The live malware sample (Malware-1), the 333 MB IRONVEIL capture, the challenges' live servers, and any team or player data. The one exception is the final team totals, kept as a bare list of numbers (no names), which the site uses to estimate where your score would have ranked.
