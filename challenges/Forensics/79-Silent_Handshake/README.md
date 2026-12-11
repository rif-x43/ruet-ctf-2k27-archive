# Silent Handshake

| Field | Value |
|---|---|
| ID | 79 |
| Category | Forensics |
| Points | 100 |
| Type | DynamicAttachment |
| Solves during the event | 93 |

## Description

Our SOC pulled a single packet capture off a compromised segment inside the nexora.internal network. Most of the traffic is just encrypted noise like a modern session. But something there was not correct. So, Reconstruct the handshake, read the conversation nobody meant for you to see, and then make their tool talk.

**Flag Format:** `RUETCTF{...}`

**Author:** DOCTOR_STRANGE

## Hints

_None._

## Attachment

- Local: [files/silent_handshake.pcap](files/silent_handshake.pcap) (325.1 KiB)
- Original URL: <https://ctfruetcsefest2k27.site/assets/65cb548df191d52db21279f4edefff7f2902ad64f2d57d3f6195b1438282bd21/silent_handshake.pcap>

## My solution / flag
