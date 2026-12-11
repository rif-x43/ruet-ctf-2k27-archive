# ruet-ctf-2k27-archive

Archive of all 81 challenges from RUET CSE Fest 2K27 CTF (GZCTF), across Web, Pwn, Reverse, Crypto, Forensics, OSINT, Misc, Hardware and Mobile, with attachments, hints and writeups, for practice.

**Browse it:** https://rif-x43.github.io/ruet-ctf-2k27-archive/

Mark challenges as solved as you practise: progress is kept in your browser, with light and dark themes. Or start from the plain [challenge index](INDEX.md) and the organizers' [announcements](notices.md).

## Layout

```
challenges/<Category>/<id>-<Title>/
  README.md        description, hints, attachment, and "My solution / flag"
  writeup.md       optional: a full writeup (used instead of the README section)
  challenge.json   the challenge as exported from the platform
  files/           the handout
data/archive.json  everything the website shows
site/template.html the website
INDEX.md           all challenges by category
notices.md         organizer announcements from the event
```

## Adding a writeup

Either write under `## My solution / flag` in the challenge's `README.md`, or add a `writeup.md` next to it (images can sit beside it and be linked relatively). Put the flag on its own line:

```
**Flag:** `RUETCTF{...}`
```

On push, GitHub Actions rebuilds the site. The challenge gets a Writeup tab, the flag is blurred until clicked, and a "Check a flag" box appears (it stores only the flag's SHA-256).

To preview locally: `node build-site.js`, then open `index.html`.

## Not in this repo

- **Malware-1 `Stage1.zip`**: a live malware sample, deliberately not committed.
- **IRONVEIL `ironveil.pcap`**: 333 MB, over GitHub's file limit.
- **Instances:** challenges marked "Instance offline" ran on live containers that shut down after the event. Their descriptions and handouts are still here.

## Rebuilding from the raw export

`organize.js` builds `challenges/`, `INDEX.md`, `notices.md` and `data/archive.json` from the platform export (`ruet_ctf_all_challenges.json`) and the downloaded `Challenge Assets/`. Neither is committed: the export holds team and player data, which this archive leaves out.

```
node organize.js     # copy attachments into place, regenerate everything
node build-site.js   # build index.html
```

Challenges were written by the RUET CSE Fest 2K27 CTF authors; this is an unofficial archive for practice.
