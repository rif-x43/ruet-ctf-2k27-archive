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
challenges/<Category>/<id>-<Title>/   README.md · challenge.json · files/ · writeup.md · flag.txt
site/        the practice site's source
scripts/     organize.js (export → archive) · build-site.js (archive → site + indexes)
data/        archive.json, the data everything is built from
```

## Writeups and flags

Add `writeup.md` and/or `flag.txt` to a challenge folder, then:

```
npm run build      # refresh index.html and INDEX.md
git push           # save to main
npm run release    # publish: the site deploys from the release branch only
```

## Not included

The live malware sample (Malware-1), the 333 MB IRONVEIL capture, the challenges' live servers, and any team or player data.
