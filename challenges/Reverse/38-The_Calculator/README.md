# The Calculator

| Field | Value |
|---|---|
| ID | 38 |
| Category | Reverse |
| Points | 432 |
| Type | DynamicAttachment |
| Solves during the event | 4 |

## Description

We found a calculator binary on a forgotten build server. It evaluates
ordinary RPN expressions, and also has a hidden license verification mode.

No flag or static dispatch table is stored in the binary. License inputs pass
through an input-gated entry blob and four chained bytecode stages whose code
is masked, reordered, and self-modifying at runtime.

**Flag Format:** `RUETCTF{...}`

**Author:** HULK

## Hints

_None._

## Attachment

- Local: [files/handout.zip](files/handout.zip) (18.3 KiB)
- Original URL: <https://ctfruetcsefest2k27.site/assets/5d86146bdbf9d4183e99df63e08ce8666e4c7ddcedaf5ba327477c0e68e81b6a/handout.zip>

## My solution / flag
