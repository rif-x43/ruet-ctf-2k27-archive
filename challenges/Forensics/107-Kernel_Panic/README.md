# Kernel Panic!!!

| Field | Value |
|---|---|
| ID | 107 |
| Category | Forensics |
| Points | 148 |
| Type | StaticAttachment |
| Solves during the event | 22 |

## Description

An implant on one of our workstations sent data to an attacker's Linux drop server. Our IDS logged the session and marked it as harmless telemetry.

The capture comes from the workstation's egress tap, several hops away from the drop server. Find out what the server actually received.

**Flag Format:** `RUETCTF{...}`

**Author:** CAPTAIN_AMERICA

## Hints

_None._

## Attachment

- Local: [files/exfil_tap.pcap](files/exfil_tap.pcap) (3.7 MiB)
- Original URL: <https://ctfruetcsefest2k27.site/assets/f42aa1da42b707887ff941336eb138cdbebb175eca36c70e7c3c97601be475f3/exfil_tap.pcap>

## My solution / flag
