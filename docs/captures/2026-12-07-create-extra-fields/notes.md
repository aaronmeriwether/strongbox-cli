# 2026-12-07 — mt=6 CreateEntry with fields beyond the extension's seven

Question: does `CreateEntryRequest` honour fields the browser extension never
sends (`notes`, `totp`, `tags`, `favourite`, `customFields`), and does the
`password` field keep multi-line text exactly?

## Setup

- macOS 15 (Darwin 24.6), Strongbox 1.65.2 (`serverVersionInfo`).
- A throwaway vault (`CLI-Test`) with no other entries; entries created in its
  root group.
- Direct from this project's client (`Session.rpc`), as in
  `2026-08-10-direct/`: no MitM. Each probe created one entry and then re-read
  it with mt=1 Search to see what was stored.

## Probes

1. The seven known fields plus every extra field in the `Credential` record's
   own shape:

   ```jsonc
   {
     "password": "pw line one\nline two\n\nline four\n",
     "notes": "notes line one\n…",
     "totp": "otpauth://totp/probe?secret=JBSWY3DPEHPK3PXP",
     "tags": ["probe-tag"],
     "favourite": true,
     "customFields": [
       { "key": "CF_PLAIN", "value": "plain line one\n…", "concealable": false },
       { "key": "CF_SECRET", "value": "secret", "concealable": true },
     ],
   }
   ```

2. Other plausible shapes: `customFields` as a `{key: value}` object, `fields`
   as an array, `customFieldsDict`, singular `note`.

## Result

- Both creates succeeded (`success: true`, a fresh UUID); no decode error for
  any extra key, whatever its shape.
- Every extra field was **silently dropped**: the response `credential` and
  the Search re-read both show `notes: ""`, `totp: ""`, `tags: []`,
  `favourite: false`, `customFields: []`.
- `password` was stored **byte for byte**, interior blank line and trailing
  newline included, in both the create response and the re-read.

So the create path can set only title, username, password, url (and icon);
multi-line secrets fit in `password`, which needs a client that does not trim
it (`add --password-stdin --raw`).
