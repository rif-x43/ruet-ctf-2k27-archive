# Twin Meridian

| Field | Value |
|---|---|
| ID | 82 |
| Category | OSINT |
| Points | 257 |
| Type | DynamicAttachment |
| Solves during the event | 15 |

> [!IMPORTANT]
> Organizer notice (08/12/2026, 16:30 (BDT)): Osint Chall: Twin Meridian's flag format has been updated!!

## Description

Two high-latitude satellite relay stations in opposite hemispheres completed a single covert handoff. Before going dark, the northern operator redacted their camera capture, scrubbed `main` in their Git repository, and rotated their PGP key. The southern operator captured a polar-orbiting L-band pass, sealed the final manifest in `vault.enc`, and repacked their scrubbed Git mirror.

Locate both stations from the recovered artifacts and reconstruct the full handoff chain.

**Flag Format:** `RUETCTF{<ICAO>_<MAIDENHEAD6>_<ARCTIC_CALLSIGN>_<YYYY-MM-DD>_<ISO2><OBS3>_<MAIDENHEAD8>_<ARCHIVAL_REF_2>_<GHOST_CALLSIGN>_<VAULT_TOKEN>}`

**Flag Example:**    ` RUETCTF{EGLL_IO91wm_KL7XYZ_2024-12-21_USBOU_DN70ia42_72469_ZL4ABC_A1b2C3d4E5f6}`

**Author:** HULK

## Hints

_None._

## Attachment

- Local: [files/attachment](files/attachment) (211.4 KiB)
- Original URL: <https://ctfruetcsefest2k27.site/assets/110b55ecc143d62369527c78c6c87ea9e374585d29dc83e6b2621e2dde94a479/attachment>

## My solution / flag
