# ruet-ctf-2k27-archive

Archive of all 81 challenges from RUET CSE Fest 2K27 CTF (GZCTF), across Web, Pwn, Reverse, Crypto, Forensics, OSINT, Misc, Hardware and Mobile, with attachments, hints and writeups, for practice.

**Practice site:** https://rif-x43.github.io/ruet-ctf-2k27-archive/
Browse by category, submit flags, mark challenges solved and track your progress (kept in your browser). Light and dark themes.

**Without the site:** start at [INDEX.md](INDEX.md). Every challenge folder has a README with everything you need. The organizers' [announcements](ANNOUNCEMENTS.md) are kept too.

## Structure

```
challenges/<Category>/<id>-<Title>/
    README.md         description, hints, attachment, "My solution / flag"
    challenge.json    the challenge as exported from the platform
    files/            the handout
    writeup.md        the writeup, once there is one        (optional)
    flag.txt          the flag, once known                   (optional)

INDEX.md              every challenge by category, with points and status
ANNOUNCEMENTS.md      organizer announcements from the event
index.html            the practice site (generated)

site/template.html    the site's source
data/archive.json     challenge data the site and indexes are built from
scripts/organize.js   step 1: raw export → challenges/ and data/
scripts/build-site.js step 2: data + writeups → index.html, INDEX.md, ANNOUNCEMENTS.md
.github/workflows/    rebuilds and deploys the site on every push to release
raw/                  the original export and downloads (not committed)
```

## Adding a writeup or flag

1. In the challenge's folder, add `writeup.md`. Images can sit next to it and be linked relatively.
2. Put the flag either in `flag.txt` or on a line of the writeup: ``**Flag:** `RUETCTF{...}` ``
3. `npm run build` to refresh `INDEX.md` and the site locally, then commit and push to `main`.
4. When you want it live: `npm run release` (fast-forwards the `release` branch to `main`). GitHub Actions deploys the site from `release` only, so work on `main` never changes the live site until you release it.

On the site the challenge gets a Writeup tab, flags in writeups stay blurred until clicked, and the flag box checks submissions. The site itself only holds the flag's SHA-256, but `flag.txt` and writeups are plain text in this repo.

## Not in this repo

- **Malware-1 `Stage1.zip`**: a live malware sample, deliberately not committed.
- **IRONVEIL `ironveil.pcap`**: 333 MB, over GitHub's file limit.
- **Live instances:** challenges marked "Instance offline" ran on servers that shut down after the event. Their descriptions and handouts are still here.
- **Team and player data:** no scores, ranks, names or solve times from the event.

## Rebuilding from the raw export

Put the platform export at `raw/ruet_ctf_all_challenges.json` (and any downloads in `raw/Challenge Assets/`), then:

```
npm run all        # organize + build
```

Node 18 or newer; there are no dependencies.

Challenges were written by the RUET CSE Fest 2K27 CTF authors; this is an unofficial archive for practice.
