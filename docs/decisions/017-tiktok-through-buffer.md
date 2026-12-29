# 017 — TikTok through Buffer

Status: accepted · Date: 2026-12-29 · Task: T89

## Context
T88 puts work videos into the TikTok inbox as drafts: our own app is in sandbox and may not publish.
Somebody has to open the phone, paste the caption and post. Volodymyr asked for videos that publish
themselves (2026-12-29).

## Options
1. Keep the drafts. Free and direct, but every video needs a hand.
2. TikTok's audit of our own app. It refused a similar app of ours as personal use.
3. **Buffer** (chosen). Its app is approved by TikTok, the free plan includes the API (3 channels, 1 key),
   and the sister project `stichfilm` uses it too.

## Decision
- With both secrets `BUFFER_API_KEY` and `BUFFER_TIKTOK_CHANNEL_ID` the channel `tiktok` is posted by
  Buffer: upload the file, `createPost` with `automatic` + `shareNow`, wait for `sent`.
- Without them T88 works as before. Removing one secret is the way back.
- The channel id is explicit, because one Buffer account may hold the TikTok of `stichfilm` too.
- The switch is in the secrets, not in the tenant YAML: the bot Worker needs no deploy.
- **Never twice.** The post id goes into the ledger as soon as Buffer has the post. A rerun only checks
  a known post. Before each `createPost`, Buffer is asked for a post of the last 7 days with the same
  text or file. A post Buffer calls failed is not sent again: Buffer has reported published posts as
  failed (its status page, 2026-11-08). The operator checks TikTok and posts by hand.

## Consequences
- The approval in the bot is the last human step: after it the video is public on TikTok.
- A third party holds the right to post to `@fadenundstimmung5`; it is withdrawn in TikTok's settings.
  Buffer gets only videos that are about to be public. The Datenschutzerklärung paragraph on TikTok
  (open since T88, Volodymyr's OK) should name Buffer.
- Two works with the same German text within 7 days count as one on TikTok.
- No TikTok sounds or stickers: those need the app.
