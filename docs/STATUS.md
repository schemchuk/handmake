# STATUS

- **Active agent:** none.
- **T89 live since 2026-12-29** (PR #243, `8b44e43`): TikTok videos publish themselves through Buffer.
  Free Buffer account (his wife's), `@fadenundstimmung5` connected; `BUFFER_API_KEY` (expires
  2027-12-29) and `BUFFER_TIKTOK_CHANNEL_ID` are in `.env` and GitHub Secrets. Checked live without
  posting: key, channel, video upload, shape of the post request. **Next:** the first approved work
  video must be public on TikTok with its caption; then T89 is accepted. Way back to drafts: delete
  the secret `BUFFER_API_KEY`. Legal, open: the TikTok paragraph of the Datenschutzerklärung (his OK)
  should name Buffer.
- **T90 in review 2026-12-29** (PR #244): the Datenschutzerklärung names TikTok and Buffer. **Blocked on:**
  Volodymyr's OK (legal text). After the merge run the Site workflow and check /datenschutz/ live.
- **TikTok profile (2026-12-29):** stays a personal account, bio ends with "Impressum: fadenundstimmung.de"
  (a clickable link needs 1,000 followers or a registered business). Reminders: from 2027-01-05 rename
  "Fadenundstimmung" to "Faden und Stimmung"; after the first public video add TikTok to `site.profiles`
  (the footer in `Base.astro` would print "Tiktok", fix the label there).
- **Moved 2026-12-29:** the repo lives in `~/VS_Code_projects/faden-und-stimmung/handmake`, next to the
  new sister project `stichfilm` (videos on handmade themes, private repo, gate 1). PR #242: reel units
  point there; installed units updated, watcher restarted. Brain `projects.toml` updated.
- **T88 merged 2026-12-29** (PR #240, `00f63f0`; bot Worker `700ff950`): work videos go as drafts to
  TikTok `@fadenundstimmung5` (wife's account) through our own sandbox app "Faden und Stimmung"
  (Volodymyr's developer account; nothing shared with other projects). Secrets `TIKTOK_CLIENT_KEY`,
  `TIKTOK_CLIENT_SECRET`, `TIKTOK_REFRESH_TOKEN` set. **Next:** check the first approved work video
  lands in her TikTok inbox + caption in Telegram; then PR with a TikTok paragraph for the
  Datenschutzerklärung (legal: his OK). Sandbox Terms of Service field points to /impressum/.
- **T87 done 2026-12-19** (PR #238, `2e09665`): reel units cap RAM and swap. Watch: `MemoryMax=3G`,
  `MemorySwapMax=256M`, `OOMPolicy=continue`, `TimeoutStopSec=10min`; cleanup: 256M/64M,
  `TimeoutStartSec=4min`. Installed in `~/.config/systemd/user/`, reloaded, watcher restarted.
  Watcher stays ~35 MB (ffmpeg is a child, peak 0.9 GB, exits). `brain-handmake` lives in the brain repo.
- **Audit green 2026-12-25** (PR #239, `839df5a`): override `css-select@6` → ^7 drops domutils 3.2.2
  (6 advisories, 2 high; Dependabot #55). Drop the override when svgo takes css-select 7. No bot deploy (site only).
- **Circle crafts fixed 2026-12-14** (PR #232, `5e9cf8d`, site deployed): /kreis/ says sewing on
  machines and crochet (not embroidery/knitting). Pinterest tidied by hand the same day: personal
  @larisash11 back to "Лариса Шемчук" without website; @fadenundstimmung About + Imprint + board text.
- **Audit green again 2026-12-14:** css-what override ^8.1.0 (PR #230, `6fe3e81`; svgo 4.1.0 still asks
  ^7, drop the override when it takes 8). Manual audit run 49231918753 passed. PR #231 (workflow:
  moderate findings no longer kill the step silently) merged with Volodymyr's OK (`eb56b52`).
- **Pinterest in the site footer 2026-12-14** (PR #229, `db1a75b`): the footer and JSON-LD `sameAs`
  link https://www.pinterest.com/fadenundstimmung/. Site run 49230193804 deployed it, live checked.
- **T84 done 2026-12-04:** the circle meets Tuesday and Thursday 14:00. Code PR #213
  (`2e44937`), bot deployed by Volodymyr, Worker `9f1c147f`; tenant YAML PR #215 (`3a24fc5`):
  reminders 10:00 on both days, Tuesday 18:00 announcement names Thursday. Site redeployed,
  /kreis/ shows both days. The PDF presentation may still say Donnerstag only.
- **T86 done 2026-12-04** (PR #216, `3756a83`): /kreis/ says free, sewing machines, beginners,
  German + Ukrainian (Claude-written on Volodymyr's instruction). Needs a Site run to go live.
  Site run done, live. AEO outreach: landshut.de event calendar series (Tue+Thu 14:00,
  2026-12-08..2027-12-31) submitted 2026-12-04, live (seen 2026-12-29), but its text still says
  "sticken, stricken" (wrong since 2026-12-14): correction letter to presse@landshut.de waits for
  Volodymyr's OK; landshut-news.de shows the same crafts. Gründl Stricktreffen-Map
  submitted by Volodymyr by hand 2026-12-04 (hCaptcha blocks agents), awaits Gründl review.
  Rerun the Perplexity prompts (~/Documents/handmake-aeo/prompts.md) in 2-4 weeks and compare.
- **T85 done 2026-12-04** (PR #214, `e52479a`): front-page circle intro, JSON-LD description and
  location, `/llms.txt`. From an OpenAEO audit; audit files live outside the repo (they name
  other local groups).
- **PR #203 deployed 2026-11-28** (`84ccbd1`), Worker `65e9eec9` (deployed by Volodymyr): a
  work keeps the author's own note in `extras.work.authorNote` (D1 only, never published).
- **Current task:** T80b merged (PR #196, `118c071`, author Codex): the reel cleanup follows bot
  hand-offs; units reinstalled in `~/.config/systemd/user/`, first run 2026-11-23 12:43 EET set
  the baseline `last`, trashed nothing. `cleanup.env` holds `REEL_HANDOFF_SECRET` and
  `REEL_HANDOFF_BOT_URL`. T80a merged (PR #195), Worker `2a7c57cd`, migration 0028 applied.
  YouTube is on since 2026-12-10 (see below).
- **Branch:** `main`.
- **Last commit:** `839df5a` fix(deps): drop vulnerable domutils 3 via css-select 7 (#239).
- **T83 done 2026-12-02:** audit green again (manual daily-audit run on `main` passed); no bot deploy
  needed (dev tooling only).
- **PR #199 merged 2026-11-27** (author Codex, reviewer Claude Code): tenant YAML `pinterest` with
  `sandbox: true`; no bot deploy needed (the Worker reads the YAML from GitHub, 5 min cache).
- **YouTube enabled 2026-12-10** (PR #224, `4859d9e`), Worker `350af639` (deployed by Claude Code after
  the first live run skipped YouTube: the Worker bundles the tenant YAML). **First live upload
  2026-12-12** (run 49004143019, work `01M9A93S…`, video `BiG8ZWyJzy4`): public, no audit needed
  (checked without login: oembed 200, not private, not unlisted). Google's docs no longer force
  private uploads from unverified API projects. A work's channel list is fixed when the draft is
  approved, so drafts approved before 2026-12-10 had no YouTube (`01M98NCA…` went out without it;
  `01M9A93S…` got `youtube` by a data edit of its `extras`); every new draft has it.
- **T81 deployed 2026-11-23** (PR #197, `7283de7`), Worker `d7542c5c` (deployed by Volodymyr).
- **T79 deployed 2026-11-24** (PR #198, `0bd493e`), Worker `6a70b2e7` (deployed by Volodymyr).
- **T82 deployed 2026-11-27** (PR #200, `af42d09`, author Codex), Worker `71098310`: new works
  default to «Повідомлення в канали: так».
- **Pinterest paused 2026-12-14** (PR #235 `pinterest.paused` schema + skip, bot Worker `e2078fad`;
  PR #236 `paused: true`): the sandbox refresh token got HTTP 401, publish runs failed 08:00/10:00/
  12:15 UTC on the Pinterest follow-up of `01M9J8GW…` (3rd attempt, the bot gives up next). New
  works skip Pinterest (reason `paused`). Unpause with the production OAuth.
- **Next step (H20):** Standard access. Trial pins are sandbox-only (the public profile is empty),
  so the footer link is hidden (PR #233, site deployed 2026-12-14). Volodymyr records the demo
  video and submits the form per `docs/pinterest-standard-access.md` (helper PR #234).
  **Submitted 2026-12-14 12:43 EET** (demo `~/Videos/pinterest-standard-demo.mp4`), status
  "Upgrade to Standard access pending"; the answer comes by email. After approval Claude Code does section 3 there (production token, `sandbox: false`, link back).
- **Blocked on:** nothing for YouTube. The API audit form (submitted 2026-11-24 09:26 EET, project
  254229190666) is no longer needed; leave it or withdraw it, Volodymyr's choice. Evidence files stay in
  `~/Downloads/youtube-audit/`. H21 done: PR #194 (`6ecc3d2`).
- **H20 progress (2026-11-27):** Trial access approved 2026-11-26. Redirect URI
  `http://localhost:8085/` added; OAuth done by a one-off local script (not committed), code
  exchanged at `api-sandbox.pinterest.com` (a production refresh token is rejected by the
  sandbox); sandbox board "Faden und Stimmung" created via API. GitHub secrets set:
  `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET`, `PINTEREST_REFRESH_TOKEN` (sandbox),
  `PINTEREST_BOARD_ID` (sandbox board). Pinterest rejected a board description containing the
  fadenundstimmung.de link ("may lead to inappropriate content"); watch for the same on Pin links.
  At Standard access: new OAuth against production and a production board, then replace
  `PINTEREST_REFRESH_TOKEN` and `PINTEREST_BOARD_ID`.
- **Open questions for Volodymyr:** none.
- **Validation (T77, local):** typecheck, eslint, prettier clean; core 417/417; publisher
  work-publish, payload, publish, threads-publish green; bot channel-followups 12/12,
  release-queue, published-callback, draft-store, composition, queue-session green; bot.test
  57/57 (needs ~5 GB under the local cgroup cap, 3 GB is killed).
- **Legal audit 2026-11-15:** Impressum street/postal code fixed in GitHub Secrets
  (`IMPRESSUM_STREET`, `IMPRESSUM_CITY`); PR #163 (Datenschutz contest section, NOTICE: MIT
  covers code only) merged with Volodymyr's OK; site redeployed (run 43736256054).
- **Security hardening 2026-11-15:** PR #165 merged with Volodymyr's OK (astro 7.4.12, sharp
  0.35.5, pnpm overrides for miniflare/typescript-estree pins, `_headers` with HSTS/CSP, CI
  `pnpm audit --audit-level high`, weekly npm Dependabot). Repo settings: Dependabot alerts and
  security updates on, ruleset `protect-main` (no force-push/deletion). Site redeployed (run
  43740186143), live headers verified. Node >=22.23.4 required (astro 7). Remaining risk:
  `GITHUB_DISPATCH_TOKEN` has Contents write; a workflow_dispatch-only token would remove it.
- **Dependabot automation 2026-11-15:** PR #170 merged with Volodymyr's OK. Minor/patch npm PRs
  auto-merge after green CI on the exact head SHA; majors stay open; operator gets Telegram
  messages. Daily `dependency-audit.yml` alerts on high/critical. First auto-merge: #166
  (`cc66559`, incl. `@anthropic-ai/sdk` 1.8.0); bot redeployed by Volodymyr, Worker
  `6b8e0b83-4f6d-448e-8642-7c7044f143ad`. Auto-merged updates reach the Worker only with the next
  manual deploy. Triage: #168 (workers-types 5) merged `8098d87` (types only, no deploy); #167
  (@types/node 26) closed, major ignored; #169 superseded by #171 (TypeScript 6, explicit
  `types: ["node"]` in tsconfig.base.json, workers-types ^5.20261114.1; peers clean). Open: #164.

- **T64c:** PR #162 squash-merged 2026-11-15; migration 0024 applied on prod D1 and bot deployed
  by Volodymyr 15:56 EET from `main` `b113ffe`, Worker `713dc7c5-957b-4ec1-90d3-41f509260269`.
  First weekly report Monday 2026-11-16 03:29 UTC (near empty).

- **T64c implementation / validation (codex, 2026-11-15, uncommitted):** added the tenant-scoped
  site block to private `/stats`, Monday seven-day reports from the daily cleanup cron, and
  deletion of site counters strictly older than 400 UTC days. Reports use completed UTC days,
  compare the previous equal window, exclude internal traffic from source percentages, and split
  long source lists into Telegram-sized messages. Added migration `0024_site_stats_reports.sql`
  (not applied): one ISO-week claim per tenant, atomically acquired before delivery. This prevents
  concurrent/retried sends; ambiguous or partial delivery is not retried until the next week.
  Delivery failures are isolated by chat/tenant and logs contain no request or recipient data.
- **T64c checks:** `pnpm --config.verifyDepsBeforeRun=false -C apps/bot run typecheck` passed.
  Attempted only touched test files with
  `pnpm --config.verifyDepsBeforeRun=false -C apps/bot exec vitest run test/site-stats.test.ts test/usage-metrics.test.ts test/composition.test.ts --maxWorkers=2`.
  Interrupted after all five usage-metrics tests timed out during local D1 initialization;
  this run did not complete. Direct Miniflare initialization confirmed sandbox
  `listen EPERM: operation not permitted 127.0.0.1`. D1-backed aggregation, Monday/concurrent
  deduplication, ISO-week rollover, retention, tenant isolation and composition tests remain
  unverified and need rerunning where localhost binding is allowed. Pure formatting and message
  splitting passed 2/2 with
  `pnpm --config.verifyDepsBeforeRun=false -C apps/bot exec vitest run test/site-stats.test.ts -t 'preserves all source lines|formats totals' --maxWorkers=2`.
  Changed TypeScript files were formatted. No Git commands, deployment or remote migrations ran;
  all edits remain uncommitted for claude-code review. Migration 0024 must be applied before deploy.

- **T64b:** PR #161 squash-merged 2026-11-15 (CI green; publisher tests updated for `?s=tg`). Bot
  deployed by Volodymyr 2026-11-15 15:45 EET from clean `main` `82df24e`, Worker
  `cb1f9325-7636-44e4-8ec6-1ddbb7b10015` (the claude-code deploy was blocked by the classifier).

- **T64c review (claude-code, 2026-11-15):** site stats cron wrapped in try/catch so it can never
  block the daily cleanup; weekly report sent with `disable_notification` (03:29 UTC); sources
  shown by name (Telegram, Threads, …, „напряму / без джерела“). Bot `site-stats`, `composition`,
  `usage-metrics` 29/29 locally (D1 tests ran outside codex's sandbox); bot typecheck pass.

- **T64b review (claude-code, 2026-11-15):** Facebook links were missed in the task text; added
  `fb` in `facebook/render.ts` and the bot preview (`preview.ts`). Channels facebook-render 29/29,
  bot preview 43/43; core, channels and bot typecheck pass. Bot redeploy needed after merge.

- **T64b validation (codex, 2026-11-15):** implemented optional source attribution in
  `canonicalUrl`; Telegram post/work/show links use `?s=tg`, Threads use `?s=th`.
  Calls without a source keep clean URLs for site navigation and canonical metadata.
  `pnpm --config.verifyDepsBeforeRun=false -C packages/core exec vitest run test/canonical-url.test.ts --maxWorkers=2`
  passed 18/18; `pnpm --config.verifyDepsBeforeRun=false -C packages/channels exec vitest run test/render.test.ts test/show.test.ts test/threads.test.ts --maxWorkers=2`
  passed 99/99; final `show.test.ts` rerun passed 15/15 after strengthening the excluded-link
  assertion. Only these four touched test files ran. Coverage includes exact localized
  post/work/show URLs, optional source tags, query encoding, excluded content and message limits
  including tags. Core/channels typechecks passed with
  `pnpm --config.verifyDepsBeforeRun=false -C <package> run typecheck`; changed TypeScript
  formatting passed. No Git commands or deployment ran; edits remain uncommitted for review.
  T64c remains untouched. Profile, QR and newsletter source links remain Volodymyr's manual step.

- **T64a live 2026-11-15 15:30 EET:** migration 0023 applied on prod D1 (Volodymyr's OK); PR #160
  merged; Site run 43719304487 uploaded the Functions bundle and `_routes.json` (deployment
  `c86dfa61`). Live check: `/?s=qr` and `/works/` with a t.me referrer were counted as `qr`/`tg`,
  `DE`; both test rows were deleted afterwards. The CI token could bind D1 to Pages.

- **T64a review (claude-code, 2026-11-15):** middleware now imports `@handmake/core/site-visits`
  (new subpath export) instead of the whole core: Functions bundle 1.09 MB → 189 KB (`tldts`).
  `public/_routes.json` excludes static assets from Functions invocations. Core 38/38, site
  54/54 (`site-visits`, `legal`), site typecheck pass. Needs Volodymyr: OK for the legal text and
  workflow change, then migration 0023 on prod D1 before the site deploy.

- **T64a validation (codex, 2026-11-15):**
  `pnpm --config.verifyDepsBeforeRun=false -C packages/core exec vitest run test/site-visits.test.ts --maxWorkers=2`
  passed 38/38; `pnpm --config.verifyDepsBeforeRun=false -C apps/site exec vitest run test/site-visits.test.ts test/legal.test.ts --maxWorkers=2`
  passed 54/54. Only these three touched test files ran. Tests cover source mappings/tag priority,
  registrable domains, bounded paths/sources, HTML filtering, bot/media/asset exclusion, fallback
  country, unchanged responses before D1 completion, synchronous/asynchronous D1 failures with
  data-free logs, legal insertion and real in-memory SQLite migration/upsert/tenant isolation.
  Core/site typechecks and changed-code ESLint pass. Changed TS/JSON/workflow files were formatted;
  lockfile YAML and dependency entries verified. The first legal run exposed a stale T49c3 draft
  assertion; corrected to assert its absence. Registry access failed (DNS); tldts 7.0.30 and its
  core dependency were restored from local npm cache with SHA-512 verification, with registry
  dependency/integrity entries added to the manifest/lockfile. Frozen network installation was
  not verified; CI must check it. Disabled pnpm's pre-run install after its read-only store-lock
  warning. No Git commands, build, deployment, production migration or broader tests ran.
  Edits remain uncommitted as requested. Legal wording awaits review; 400-day deletion is T64c.

- **T63 live check 2026-11-15 13:54–13:58 EET:** Telegram Desktop video was rejected because it
  lasts 60.6 s (Telegram reports 61 > 60), not because of size; the new log line showed
  `paths:["duration"]`. The 59 s trim was accepted; the people buttons appear only after storage.
  Test draft `01M7FGNV…` was rejected by Volodymyr (no publication).

- **T63:** PR #158 squash-merged 2026-11-15 by claude-code (CI green). Bot deployed by Volodymyr
  2026-11-15 13:45 EET from clean `main` `caf0476`, Worker `a554c3dd-31fc-4dd0-9929-9f8a571c2bef`.

- **T63 validation (codex, 2026-11-15):**
  `pnpm -C apps/bot exec vitest run test/work-video.test.ts test/preview.test.ts --maxWorkers=2`
  passed: 2 files, 57/57 tests. Only touched bot test files were run; no typecheck, build or
  broader suite. Tests cover getFile size fallback, unavailable size/API failure, missing/zero
  duration, actual over-limit values, rejection metadata, cancellation-only intake keyboard and
  no confirmation line before video storage. Rejections use the existing error logger with
  metadata only; no media bytes are downloaded. No Git commands or deployment. Edits remain
  uncommitted for reviewer handoff; Telegram Desktop live verification remains after redeploy.

- **Bot redeploy 2026-11-15 10:46 EET (Volodymyr, clean `main`):** Worker
  `0a530c3b-edae-4b89-a040-185eb8da1c02`. The previous Worker `7806cb04` (deployed 2026-11-14
  15:57 EET, unrecorded) predated T62's `site.makingOf` schema, so the runtime-fetched tenant
  config failed strict parsing: `/show` answered "Покази вимкнені…" and config-reading crons were
  at risk. Rule: any merge that adds tenant config keys needs a bot redeploy in the same step.
- **T62 validation (codex):** core `test/tenant.test.ts` 56/56; site
  `test/making-of.test.ts` and `test/making-of-build.test.ts` 3/3, all with `--maxWorkers=2`.
  Core/site typechecks and local 68-page build pass. Fixture builds verify both languages,
  contacts, ADR links, local muted video, every page's footer, sitemap and optional-page absence.
  Pure ledger statistics include tenant isolation and pending/failed entries. Real config has only
  GitHub contact; LinkedIn/e-mail remain fixture-only. No Git writes, network or deployment.

- **T62:** PR #157 merged 2026-11-14 by claude-code (CI green). Making-of page /technik/ with
  Volodymyr's name and contacts (his choice), footer link agreed by the author. No bot deploy.

- **T61:** PR #156 merged 2026-11-14 by claude-code (CI green). Circle presentation PDFs (DE/UK)
  linked per language on the circle page. Site only, no bot deploy.

- **T60d:** PR #155 merged 2026-11-14 by claude-code (CI green). Reading pages, newsletter, contrast
  (muted #59616d). Codex's out-of-scope rewrite of the gift PDF was reverted before commit.


- **T60c:** PR #154 merged 2026-11-14 by claude-code (CI green). Handwritten name, uncropped
  sewn-on media with build-time dimensions. Site only, no bot deploy.


- **T60b:** PR #153 merged 2026-11-14 by claude-code (CI green). Seam and turning roll; review note
  (needle offset) moved to T60c. Site only, no bot deploy.


- **T60a:** PR #152 merged 2026-11-14 by claude-code (squash c285b11, CI green). Review found and
  codex fixed: data: textures rejected by the build policy (moved to public/textures), brand name in
  fontStack, horizontal scroll and a 210 px roll at 320 px. Site only, no bot deploy.


- **T59 implementation/validation (codex, edit-only):** blank incoming comment text is
  skipped after advancing the watermark; blank pending rows stay `new` without drafting
  or error logging. Added empty/whitespace regressions for incoming and stored Facebook
  comments. Bot typecheck passes. Only `test/comment-collect.test.ts` was run with
  `--maxWorkers=2`; the D1 sandbox stalled without test results and was interrupted, so
  tests remain unverified. No Git commands, network calls or deployment.

- **T59:** PR #151 squash-merged 2026-11-14 by claude-code (CI green). Bot-only, no migration;
  bot deployed by Volodymyr 2026-11-14 15:27 EET from a clean `main` worktree, Worker
  `3c932b61-08d4-456f-8f2b-7c290aab9e08`; 15:30 tick logged no errors. Incident: deploy
  `964d60d1` (15:00 EET) bundled uncommitted T60 core changes and broke every cron with
  `invalid tenant config at site.theme.colors.rule`. Deploy the bot only from a clean tree
  or a separate worktree, never from a branch switch carrying uncommitted changes.
- **T58:** PR #150 squash-merged 2026-11-14 by claude-code (CI green). Channels-only, no
  migration; bot deployed by Volodymyr 2026-11-14 14:15 EET, Worker
  `6080ff0c-c178-4ebc-af91-31ee8294ee99`. Live: 14:15 tick stored IG 2 / FB 3 comments, cards
  sent; a blank FB comment fails drafting every tick (→ T59).
- **T58 implementation/validation (codex, edit-only):** default global fetch now runs through
  an arrow in `MetaGraphClient` and `TelegramAdapter`, avoiding a client receiver in Workers.
  Token exchange, Instagram upload and Threads already use receiver-free calls. Added global
  fetch receiver regressions for Meta and Telegram; affected channels tests 207/207 pass
  across eight files (`--maxWorkers=2`), and channels typecheck passes. No Git commands,
  network calls or deployment; changes await claude-code review.

- **T57:** PR #149 squash-merged 2026-11-14 by claude-code (CI green). Bot-only, no migration;
  bot deployed by Volodymyr from clean `main` 2026-11-14 13:57 EET, Worker
  `f8ef3351-e074-4e50-9a2b-754e9687662a`.
- **T57 implementation/validation (codex):** removed own-media input, preview and storage wiring
  from `/show`; ready unapproved shows retain cancel (`owncancel`). Legacy `own*` actions are
  stale, legacy draft media are ignored, unfrozen proposals drop authentic refs, and frozen
  approvals remain unchanged. Preview tests 28/28 pass (`--maxWorkers=2`); bot typecheck includes
  tests; changed-file ESLint, Prettier and diff checks pass. Approval/session tests with
  `--maxWorkers=2` stalled without results in the D1 sandbox (including a bounded-hook retry)
  and were interrupted. Review (claude-code): legacy proposals now omit `authentic` instead of an
  empty list; approval 20/20 and the new session cases 8/8 pass; the full session file stalls
  locally under the 3 GB cgroup, CI decides. No network, commits or deployment.

- **Full `/show` run 2026-11-14:** show `01M7CGZVW0PG0FQ7WDFDZQS3WG` (work `01M7CH07KE5PY7KGSAN2354KZ2`)
  published to site (5 media byte-equal), Telegram 68-73, Instagram, Facebook, Threads; cost EUR 1.10
  (video regenerated once). Findings: own-media step blocked the author (→ T57), IG/FB comment
  collection failed every cron tick: unbound `fetch` in `MetaGraphClient` (fixed, T58/T59 deployed).

- **T56 implementation/validation (codex, edit-only sandbox):** neutral pending-video prompt
  hides publish; malformed work/video keeps the setup error. Stale publishing drafts offer
  consent and retain atomic reclaim on confirm; fresh publishing replies busy. Preview tests
  43/43 pass (`--maxWorkers=2`); bot typecheck includes tests; changed-file ESLint, Prettier
  and diff checks pass. Combined preview/bot Vitest stalled without results in the D1 sandbox
  and was interrupted; D1-backed bot tests, including ready/fresh/stale/published/collecting
  consent and redispatch regressions, require reviewer execution. No network or Git writes.

- **T55e2 implementation/validation (codex, edit-only sandbox):** Facebook multipart MP4
  `source` with photo caption, shared per-call retries, separate `<workId>-video` ledger via
  `deliverWorkVideo`. Direct Page upload records the accepted post id without container polling.
  Threads appends a VIDEO child using the committed work-root raw URL, publishes one carousel
  under the photo ledger, and gives the video child/parent independent 72 x 5000 ms polling;
  photos retain their existing budget. Mocked HTTP covers upload bytes, retries, errors,
  timeout boundaries, resume and publisher wiring. Channels affected tests 114/114; publisher
  work-publish 25/25 plus Facebook/Threads publish 18/18 pass (`--maxWorkers=2`). Core,
  channels and publisher typechecks include tests; changed-file lint/format and diff checks pass.
  No network, pull, commit, push or deploy. Live raw-video acceptance remains for claude-code.

- **T55e1 implementation/validation (codex, sandbox):** Instagram REELS resumable binary upload,
  bounded FINISHED polling, caption from the photo operation, per-call upload 429/190 retries,
  separate `<workId>-video` ledger preserving Telegram entries. Failed Reel retries skip photos;
  completed video entries skip upload. Proposed split leaves Facebook/Threads for T55e2.
  Mocked HTTP only. Targeted Vitest with `--maxWorkers=2`: Instagram adapter 33/33 and
  work-publish 23/23. Core/channels/publisher typechecks include tests; changed TypeScript ESLint,
  Prettier and diff checks pass. Initial adapter run had one obsolete error-message assertion,
  updated for video support. No network, pull, commit, push or deploy; live verification remains
  with claude-code after review/merge.
  Blocking review fix: video ops now use independent `videoStatusPollIntervalMs` (5000 ms)
  and `videoStatusPollMaxAttempts` (72); images retain 2000 ms / 30 polls. Regression tests
  publish a Reel FINISHED on poll 72, reject one still processing after poll 72, and reject
  an image after 30 polls even when FINISHED would arrive on poll 31. Upload occurs once.
  Adapter Vitest `--maxWorkers=2`: 36/36; channels typecheck includes tests; changed-file
  ESLint, Prettier and diff checks pass. Initial regression run exposed a mock URL matcher
  ignoring the auth query; corrected matcher and rerun passed. Edit-only sandbox fix;
  no pull, commit, push or deploy, as requested by Volodymyr.

- **T55d implementation/validation:** static MP4 route reads declared work video through the
  tenant-scoped store, preserves bytes and serves video/mp4; excluded works expose no video route.
  Work details render the video after photos with localized authenticity caption, accessible label,
  controls/playsinline/metadata preload and fallback link. No autoplay or external player.
  Fixture builds cover DE/UK, unchanged video-free works, byte preservation, hidden media and
  missing video. Site typecheck includes tests; changed TypeScript ESLint/Prettier and diff checks
  pass. Targeted Vitest (--maxWorkers=2): portfolio/site-data 18/18; final build tests 5/7,
  including video/no-video and build-policy cases. Two negative builds fail their message assertions
  because sandbox Astro child errors have empty stdout/stderr (missing video and malformed work);
  claude-code reran portfolio-build outside the sandbox: 7/7. No build or test stalled.
  Prettier cannot parse Astro in this repo (no Astro plugin); markup follows the show page.
  No network, pull, commit, push or deploy; files left for claude-code review.

- **T55c implementation/validation:** bounded 20 MB Telegram video download; reuse T53d lossless
  remux/probe/metadata checks; store `video.mp4` with the work before channel delivery and reuse it
  on retry. Telegram video replies to the recorded album with its own `<workId>-video` ledger;
  failed video retries preserve photo delivery. Dry-run supports fresh and saved video. Store video
  access validates tenant and rejects symlinks. Existing Telegram adapter reused unchanged.
  Targeted publisher tests 29/29 (work-publish 20, authentic-media 2, Telegram media source 7),
  stores git-works 13/13, all with `--maxWorkers=2`. Publisher/stores typechecks include tests;
  changed-file ESLint/Prettier pass. No full suite, network, deployment, commit or push.

- **T55c review fixes (codex, sandbox):** use filesystem-safe `<workId>-video` for the
  video ledger and idempotency base. Regression checks the actual ledger paths contain no colon,
  the committed video ledger path, and the idempotency base. Missing saved video still throws
  `Published work video is missing` (including a missing file on disk); the author notification
  now says the video could not be found for retry. Work-publish 21/21 with `--maxWorkers=2`;
  publisher/stores typechecks (including tests) and all changed-file ESLint/Prettier pass.
  No pull, commit or push; existing sandbox changes remain for claude-code review.

- **T55e1:** PR #145 merged 2026-11-14 by claude-code with Volodymyr's OK (squash, CI green).
  Channels/publisher only, no bot deploy.
- **T55d:** PR #144 merged 2026-11-14 by claude-code (squash, CI green, no findings). Site only.
- **T55c:** PR #143 merged 2026-11-14 by claude-code with Volodymyr's OK (squash, CI green).
  Publisher only, no deploy. Work videos now reach the content store and Telegram.
- **T55b:** PR #142 merged 2026-11-14 by claude-code with Volodymyr's OK (squash b7d0e70, CI green).
  No migration, secrets or wrangler change. Bot deployed from clean `main`, Worker
  `ed2d1672-e3aa-4c93-9f64-0aa73d3e0ce6`.
- **T55b implementation/validation:** versioned optional video controls after photos, metadata limits,
  document resend hint, replace/remove/skip, people confirmation, video preview and approved job
  metadata. T55a review note: publication metadata requires both video fields or neither.
  Targeted pure tests: work-video 7/7, core work-draft 19/19; workspace typecheck and changed-file
  ESLint/Prettier pass. D1-backed work-session tests stalled in the sandbox; claude-code reran them:
  three fixture bugs fixed in review (video/document updates kept the `bot_command` entity, mock API
  lacked `sendVideo`), then work-session 28/28, work-video and bot.test green, bot typecheck clean; core test typecheck
  fix (extras indexing) after the first CI run.

- **T55a:** PR #141 merged 2026-11-14 by claude-code (squash, CI green, no blocking findings).
  Core only: no bot deploy needed until T55b.
- **T55a implementation/validation:** optional human MP4 video metadata on works; optional
  `videoFileId`/`videoPeople` in work publication metadata, preserved through draft approval.
  Core tests pass (329/329, `vitest run --maxWorkers=2`); core typecheck, changed-file ESLint
  and Prettier pass. Tests cover legacy works/jobs, video round trips and invalid metadata.
  Files only; no commit, push, deployment or network access.

- **T34:** done 2026-11-13, PR #140 squash-merged by claude-code; docs only, no bot deploy.
  Reassigned to Codex by Volodymyr in chat 2026-11-13; reviewer claude-code.
  README now includes employer-facing architecture/trade-offs and H12 GIF/MP4 from
  the H12 recording. Operations guide covers isolated test setup and recovery.
  Local Markdown targets, formatting and sample dry run pass; tsx IPC needed an unrestricted run.
  No deployment, migrations, paid calls, workflow edits or production publishing performed.
  Review fixes complete: unattended paid announcement cron warning, source-review acceptance
  per Volodymyr's 2026-11-13 decision, and real one-publication `/stats` snapshot.
  Fixes written by codex (sandboxed run); committed and pushed by claude-code. Prettier and
  `git diff --check` pass.

- **H12:** done 2026-11-13. Demo recorded on the test channel; bot switched to test mode for the
  recording and back to live. Cloudflare returned 500 / code 10013 on three `wrangler deploy`
  attempts (17:18-17:29 EET); a `versions upload` at 17:32 passed, so it was a transient API error.
  Bot redeployed live from clean `main` by Volodymyr 2026-11-13 18:01 EET, Worker
  `674f193b-01cc-4e95-aa3a-742b993e48ba` (includes T33); redeployed again 18:08 EET, current live
  Worker `5e256a34-cfe6-4322-8f9f-f3d2b3c71b22` (`PUBLISH_LIVE = "true"`).

- **T33:** PR #139 merged 2026-11-13 by claude-code (squash 3fc144d, CI green) with Volodymyr's
  OK after re-review of 7a32ee4 (hashtag placement, cleanup reconciliation in `finally`).
  Migration 0022 applied to prod D1 by claude-code 2026-11-13 at Volodymyr's request.

- **T33 validation:** full local bot 809/809, channels 338/338 and site 58/58 pass.
  Workspace typecheck/build, lint, formatting and staged gitleaks pass. CI run 43446665835
  passed on 0766bbc: all 1,971 tests, typecheck/build, lint/format, actionlint, dry-run and secrets.
  Sandboxed D1 initialization stalled; site child-process diagnostics were unavailable;
  unrestricted runs passed. The initial unrestricted full bot run was restarted with verbose progress.
  Definitions and deployment prerequisites: docs/usage-metrics.md. PR #125/#127 notes resolved.
  No production migration, deploy, publishing, paid calls, workflow or secret changes.

- **T54a:** PR #138 merged 2026-11-13 by claude-code (squash 953773a, CI green, no findings).
  No migration, no secrets, no wrangler change. Bot deployed by Volodymyr from clean `main` 2026-11-13, Worker
  `56f39724-1635-4034-b6fb-a752d730fcb7`.

- **T54:** PR #137 merged 2026-11-13 by claude-code (squash 871b114, CI green). No migration,
  no secrets, no wrangler change. Bot deployed by Volodymyr from clean `main` 2026-11-13, Worker
  `4a3b6d46-41cc-4d5e-840a-b9e57c2b4f65`. Review findings moved to T54a.

- **T31e:** PR #136 merged 2026-11-13 by claude-code after re-review (blocking canonical-link
  finding fixed in 8ddd484, CI green). No migration, no secrets, no wrangler change.
  Bot deployed by Volodymyr from clean `main` 2026-11-13, Worker
  `f1f8a57f-b104-4f83-8e39-c378e6674840`. First live closing without Facebook: 2026-11-18 20:00 Berlin.
  UA/DE Facebook ballot text approved by Volodymyr in chat 2026-11-13.

- **T31e review fix:** canonical links now apply only to free posts in the Facebook renderer
  and author preview. UA/DE ballot regressions use enabled canonical settings and assert no
  site link; existing free-post link tests still pass. Preview 36/36, Facebook renderer
  29/29, bot typecheck, changed-code lint and formatting pass. Authenticity label on real
  handmade ballot photos is intentional. No deployment or production publishing.

- **T31e validation:** affected bot suites 99/99; Facebook renderer 29/29; bot typecheck,
  changed-code lint and formatting pass. Production scheduler regression includes delivered
  Facebook, Instagram and Threads ballots: Facebook digit comments are never requested;
  Telegram/Instagram/Threads total is readable and author prompt omits Facebook.
  Facebook previously skipped ballots entirely; shared preview/publisher renderer now emits
  a numbered-photo UA/DE invitation to vote in Telegram or Instagram, independent of editable
  comment-vote text. Ordinary Facebook comment inbox is unchanged. Historical tallies remain
  immutable. Sandboxed D1 run interrupted; unrestricted targeted rerun passed.
  No migration, workflows, wrangler, secrets, deployment or production publishing changed.

- **T53g:** PR #135 merged 2026-11-13 by claude-code after review (no blocking findings, CI
  green). Publisher only: no bot deploy, no migration, no secrets.

- **T53g validation:** publisher targeted suites 62/62; core ledger/show 78/78; publisher
  typecheck and changed-code lint pass. Framed-name collision rejects before filesystem/Git
  effects; legacy hash-prefix rejection preserves progress and sends nothing. Recovery documented.
  No deploy, publishing, workflows, migrations or secrets changed.

- **T53f:** PR #134 merged 2026-11-13 after claude-code review (no blocking findings, CI green).
  No migration or secrets. Bot deployed from clean `main` by claude-code, Worker
  `e1fa1dcb-2b0e-4ce3-80fa-910a55f5966f`. First real authentic show copy not yet verified live.

- **T53f implementation:** authentic-first photos/URLs on all four channels, generated-image start
  captions, authentic-first Telegram video replies with a persisted selector and hash guards.
  PR #133 site labels and DE no-authentic build assertion addressed. Channels 336/336, core 305/305,
  publisher 270/270 and site 53/53 pass; workspace typecheck/build, lint, formatting and staged
  gitleaks pass. Initial fixture failures corrected; final publisher run used one worker/30 seconds;
  site rerun outside sandbox restored child-process diagnostics. No deployment or publishing.

- **T53e:** PR #133 merged 2026-11-13 by claude-code after review (no blocking findings, CI green).
  Site only: no bot deploy, no migration; the site picks it up on the next publish.

- **T53d rollout:** PR #131 merged 2026-11-13 by claude-code with Volodymyr's OK after review
  (no blocking findings, CI green). No migration. R2 lifecycle rule `show-authentic-30d`
  (`show-authentic/`, 30 days) added to `handmake-show`. Bot (with T53c) deployed from clean
  `main`, Worker `0adbbf5a-1f5f-44f6-bee8-219789ebc583`. The Pages token got 403 on R2 reads, so
  PR #132 (`cb11810`) maps a separate `CLOUDFLARE_R2_READ_TOKEN` secret (account R2 admin read-only,
  `handmake-publisher-r2-read`) into the publish step; verified: real object read 200, write 403.
- **T53d implementation:** scoped private R2 authentic/marked reads, lossless JPEG APP1/APP13
  removal, audio/video stream-copy remux and duration/location checks, Git-store authentic media,
  idempotent retry and temporary-store dry-run. PR #130 approval/cancellation correctness notes
  addressed; bounded 20 MB upload buffering remains a documented optional optimization.
- **T53d validation:** publisher 266/266, stores 46/46, bot approval/authentic 29/29 pass;
  workspace typecheck, build, lint, changed-file formatting and staged gitleaks pass. JPEG GPS EXIF/pixel equality,
  progressive scans/ICC, QuickTime location removal and audio/video packet hashes covered.
  Initial integration failures exposed missing store support and temporary linked work; fixed.
  Sandboxed D1 run stalled; unrestricted targeted run passed. No deploy, lifecycle mutation,
  production publishing, paid calls or migrations. Verify the existing Cloudflare API token has
  R2 object read permission before rollout; runtime requests were mocked locally.

- **T53c implementation:** private authentic R2 refs and mixed-job marked refs; retry reuse,
  bounded downloads, confirmation/CAS approval and PR #129 UI follow-ups. Publisher ref resolution
  and metadata stripping are implemented in T53d, pending review/merge.
- **T53c validation:** full bot suite 799/799 (44 files) passes; workspace typecheck/build, lint,
  changed-file formatting and staged secret scan pass. Targeted tests also pass. The sandboxed D1
  run was interrupted; unrestricted runs passed. A server restart lost the first full run, so it
  was repeated successfully. No deployment, production publishing, paid calls, workflows, secrets
  or migrations changed. PR #130 CI was pending at handoff.

- **T53c rollout:** PR #130 merged 2026-11-13 by claude-code with Volodymyr's OK after review
  (no blocking findings, CI green). No migration. Bot deploy deferred by Volodymyr until T53d is
  merged: the current publisher cannot resolve mixed `show-authentic`/`show-marked` refs. Deployed
  Worker is still T53b (`72235c78-6435-42c1-95d4-516d2c571b8c`).
- **T53b rollout:** PR #129 merged 2026-11-13 by claude-code with Volodymyr's OK after review
  (no blocking findings, CI green). No migration. Bot deployed from clean `main` by claude-code,
  Worker `72235c78-6435-42c1-95d4-516d2c571b8c`.
- **T52 rollout:** PR #127 merged 2026-11-13 by claude-code with Volodymyr's OK after review
  (no blocking findings, CI green). No migration. Bot deployed from clean `main` by claude-code,
  Worker `177a5254-aec2-4933-9a7d-0fd5896f0dcb`. Existing site pages change on the next site build.
- **T51 rollout:** PR #126 merged 2026-11-13 by Volodymyr after claude-code review (no
  blocking findings, CI green). No migration. Bot deployed from clean `main` by
  claude-code, Worker `7f040189-e5b5-4f86-bb84-c13e43b94759`.
- **T53a rollout:** PR #128 merged 2026-11-13 by claude-code (re-review after blocker fix, CI
  green). No migration. Bot deployed from clean `main` by Volodymyr,
  Worker `33cf33ab-9097-4037-b724-d9c389460afe`.
- **Last bot deployment:** T53b, Worker `72235c78-6435-42c1-95d4-516d2c571b8c`
  (claude-code, clean `main`).
- **Review notes:** docs/review-notes.md; read only relevant sections (ADR 009).
- **T53a review-fix validation:** core 305/305, core typecheck, changed-file lint and formatting
  pass. Both photo and video round-trip `people: both`.
- **T53a initial validation:** core 304/304 tests pass; workspace typecheck/build, lint and changed-file
  formatting pass. Optional authentic JPEG/MP4 declarations, bounds, disjoint names, exact
  publication refs and YAML round trips covered. No deployment, migrations, workflows,
  production publishing or secret changes.

- **T32d rollout:** PR #125 merged 2026-11-12 by claude-code with Volodymyr's OK (re-review
  after blocker fix, CI green: bot 780, publisher 259, site 53). No new migration. Bot deployed
  from clean `main` by Volodymyr, Worker `d0e03dce-2ddc-4a66-bbf1-5a752b13cb31`.
- **PR #125 review-fix validation:** publisher callback 11/11, real D1 retention/composition
  22/22; workspace typecheck, lint and changed-file formatting pass. No deployment,
  production publishing/SQL, workflows, secrets or flags changed.
- **T32d validation:** targeted real D1 bot suites 73/73 plus final retention/composition
  rerun 21/21 (76 distinct bot tests across the runs); publisher publish 12/12; core callback
  9/9. Workspace typecheck/build, lint and changed-file formatting pass. D1 tests use two
  workers, two CPU affinity and 1536 MiB Node heap. Initial sandbox D1 run stalled and was
  interrupted; unrestricted run passed. Covers exact inclusive 90-day UTC/DST cutoff,
  winners/unpublished results, tenant isolation, concurrent cleanup, rollback, failed-edit
  recovery, callback completion evidence and author photo fallback. No production SQL,
  publishing, deployment, workflow, secret or flag changes.
- **T32c3 rollout:** PR #124 merged 2026-11-12 by claude-code with Volodymyr's OK (re-review
  after blocker fix, CI green). Migration 0021 applied to prod D1 by Volodymyr before merge. Bot deployed from clean `main`
  by Volodymyr, Worker `b488fdad-5ca1-4f04-8982-fb896557f479`.
- **Open questions for Volodymyr:** Instagram owner identity remains unverified.
- **T32c3:** private allow-listed `/entries`, tenant-bound buttons, immediate D1 name deletion,
  bounded localized public progress, missing-receipt/unknown/rejected states; winner, work and
  consent retained. PR #123 notes addressed: durable fair retry attempts (migration 0021),
  reconciliation after other crons, exact operator recovery runbook.
- **PR #124 review-fix validation:** real D1 52/52 across four files, two workers, two CPU
  affinity and 1536 MiB Node heap; final author-command/no-change rerun 7/7. Workspace typecheck/build, lint and changed-file formatting pass. One old missing-receipt assertion updated to the
  unpublished state; a callback test exceeded five seconds, so the final run uses 30 seconds.
  No deployment, production SQL, publishing, dispatch, workflow, secret or flag changes.
- **T32c3 validation:** targeted real D1/composition/cron suites 98/98 across eight files,
  two workers, two CPU affinity, 1536 MiB Node heap. Workspace typecheck/build and lint pass;
  final tenant-scope rerun 4/4, changed-file lint/format pass. Initial sandbox D1 run stalled and was interrupted;
  unrestricted tests pass. Migration 0021 applied only in test DBs. No production SQL,
  dispatch, public edits, workflow/secret/flag change or deploy.
- **T32c2 rollout:** PR #123 merged 2026-11-12 by claude-code with Volodymyr's OK (no blocking
  findings, CI green). Migration 0020 applied to prod D1 by Volodymyr before merge. Bot deployed from clean `main`
  by Volodymyr, Worker `4a9d743b-0ccb-42bf-ab80-b23efa3b750e`.
- **T32c2 validation:** real D1 60/60 (reconciliation, withdrawal, composition, callback),
  two workers, two CPU affinity and 1536 MiB Node heap cap; core 283/283, channels 288/288
  plus final adapter 52/52. Workspace typecheck/build, lint and changed-file formatting pass.
  Initial sandbox D1 invocation stalled and was interrupted; capped unrestricted runs passed.
  Unknown remote outcomes retain non-expiring locks until proven quiescent operator recovery;
  no timeout takeover. See docs/name-reconciliation.md. Site paths checked; rebuild defaults
  to no-op. Migration 0020 applied to test DBs only. No production edits, dispatch, deployment,
  remote migration, workflow/secret/flag change. T32c3 must expose unresolved lock/error states.
- **Production baseline:** T32c1 migration 0019 applied by Volodymyr; Worker
  `a288c62e-080f-4100-8fbc-d5641951b715`. `wotwPoll` enabled by Volodymyr 2026-11-12
  before withdrawal/retention rollout and the Instagram owner check.
- **T32c1 validation:** core 283/283, channels 288/288, targeted real D1 55/55 (four files,
  two workers, two CPU affinity, 1536 MiB Node heap cap), publisher publish 12/12 pass.
  Workspace typecheck/build, lint, changed-file formatting and diff checks pass; initial language
  parity fixture type inference corrected. Initial sandbox D1 run interrupted; capped unrestricted
  run completed. Migration 0019 applied only in test databases. No deployment, public edits,
  production name deletion, workflow/secret/flag change or dispatch. Retention timestamp prerequisite
  for non-receipt channels is documented under T32c/T32d. Deploy the updated bot before publisher
  runs carrying the new strict-plan `pollLanguage` field.
- **PR #122 review-fix validation:** real D1 withdrawal/callback 35/35 with two workers,
  two CPU affinity and 1536 MiB Node heap cap; core 283/283, Telegram render 43/43 and publisher
  publish 12/12 pass. Workspace typecheck/build, lint, changed-file formatting and diff checks pass.
  Instagram/Facebook/Threads deliveries no longer cause false missing receipts; missing Telegram
  receipts remain detectable. Shared `postPollLanguage` drives both frozen plans and name resolution.
  No production changes, migrations applied remotely, deployment, publishing or dispatch.
- **PR #122 CI-fixture fix:** both YAML test overrides in poll-closing-runtime now match either
  boolean value, independent of the production flag. Targeted real D1 suite 15/15 passes with
  two CPU affinity, two workers and 1536 MiB Node heap cap; changed-file lint/format pass.
  Test-only change; no production configuration, workflows, migration, publishing or deploy.
- **T32b validation:** core 282/282, channels 287/287; publisher 259 tests covered across
  the full run (257 passed, one new config-drift fixture failed) and corrected publish suite
  (12/12). D1 callback 27/27 and related draft/result/cron 73/73 pass. Workspace typecheck/build,
  lint, changed-file formatting and staged gitleaks pass. Sandbox D1/publisher runs stalled and were interrupted;
  unrestricted runs completed. Anonymous plans survive partial delivery, configuration drift,
  duplicate callbacks and draft cleanup; retention uses channel completion time.
  Migration 0018 added locally only; no deployment, production publishing, name deletion or flag change.
- **T32b rollout:** PR #121 merged 2026-11-12 by claude-code with Volodymyr's OK (no blocking
  findings, CI green). Migration 0018 applied to prod D1 by Volodymyr; bot deployed from clean `main`
  by Volodymyr, Worker `9b2f4a8a-7493-4d55-9419-5a77e08f580e`.
- **T32a validation:** channels 281/281 and core 279/279 pass; workspace typecheck/build,
  lint, changed-file formatting and staged secret scan pass. Telegram edits only existing IDs,
  resolves tenant secrets, reconciles unchanged messages and retries bounded 429 responses.
  Transport/API/destination errors on the edit path omit private text and token-bearing URLs.
  No production publishing, deployment, name deletion, migrations or flag changes.
- **T32a rollout:** PR #120 merged 2026-11-12 by Volodymyr after claude-code review (no blocking
  findings, CI green). No migration, wrangler or secret change; no live caller of `editMessage` yet.
  Bot deployed by Volodymyr from clean `main`, Worker `d6f6016f-de37-4cdf-8ce1-e2aa4f57cd0d`.
- **T31d3 rollout:** PR #119 merged 2026-11-12 by claude-code with Volodymyr's OK after one
  review round (both blocking findings fixed, CI green, affected suites 19/19 locally).
  No migration or wrangler change; the new secret is optional while the flag is off.
  Bot deployed by claude-code from clean `main`, Worker `45accbdd-6840-4ffa-863b-33ed8d2e342e`.
- **T31d2 validation:** bot 726/726 (37 files), including 17 new result tests; workspace
  typecheck/build, lint, changed-file formatting and staged gitleaks pass. Real D1 covers
  competing choices, retries after draft cleanup, tenant/week isolation, claim restrictions,
  placeholder-only content and rollback at each transaction write. Initial new isolation
  fixture reused an entry ID across weeks; corrected fixture and full rerun pass. Sandboxed
  D1 run stalled and was interrupted; unrestricted targeted and full suites pass.
- **T31d2 rollout:** PR #118 merged 2026-11-12 by claude-code with Volodymyr's OK (no blocking
  findings, CI green). Remote D1 migration 0017 applied by Volodymyr. PR #117 Instagram owner-ID
  verification remains a pre-live requirement; see docs/contest-vote-collection.md.
- **Bot deploy:** `4b32d7c` deployed by Volodymyr 2026-11-12, Worker version
  `2ead6d29-f799-45fc-a620-8f7cc933878a`.
- **T31d1 rollout:** PR #117 merged 2026-11-12 by Volodymyr after claude-code review (no blocking
  findings, CI green). Changes `apps/bot` and `packages/`; no migration, wrangler or secret change.
- **Open questions for Volodymyr:** before T31d goes live, check on real posts that Facebook
  reader comments come with `from.id` (otherwise every result is unreadable) and that an
  Instagram owner comment's `from.id` equals the IG User ID (otherwise owner votes count).
- **T31c rollout:** PR #116 merged 2026-11-11 by Volodymyr after claude-code review (no blocking
  findings, CI green). No migration or config change; no deploy needed (no live caller until T31d).
- **T31c validation:** full bot 706/706 (36 files), channels 261/261 and core 279/279 pass.
  Workspace typecheck/build, lint, changed-file formatting and staged gitleaks pass.
  CI passed on implementation commit `74aeced` (run 43074690272). D1 tests cover combined
  counts, independent network identities, concurrent/repeated closing, missing/failed/legacy
  deliveries, absent capabilities, API failure and anonymous aggregate persistence. Real
  Instagram reader with mocked HTTP covers complete/truncated pagination. Initial tests
  incorrectly used a nonexistent delivery `skipped` status; corrected to the skipped opening
  receipt and absent delivery model. Initial sandbox D1 run stalled; unrestricted runs pass.
  No deployment, migration, live publishing, paid calls, workflow or secret changes.
- **T31b rollout:** PR #115 merged 2026-11-11 by Volodymyr after claude-code review (no blocking
  findings, CI green). Bot deployed by Volodymyr, Worker `7f1035a3-909a-4850-a71b-05a9f930867b`.
  Remote D1 has migration 0016 (`poll_closings`): `migrations apply --remote` reports none pending.
- **T31a rollout:** PR #113 merged 2026-11-11 by claude-code after review (no blocking findings,
  CI green). No migration or config change. Bot deployed by Volodymyr from clean `main`,
  Worker `4755988b-3c35-4e92-9f8c-8423e613e625` (wrangler needed `--dns-result-order=ipv4first`:
  local IPv6 is broken).
- **CI ffmpeg (PR #114):** merged 2026-11-11 by Volodymyr. Ubuntu apt archive was unresolvable
  from runners; all four ffmpeg steps now use `.github/scripts/install-ffmpeg.sh` (static
  ffmpeg/ffprobe 6.1.1 from `eugeneware/ffmpeg-static@b6.1.1`, sha256-pinned), 10-minute limit.
  Approved by Volodymyr. First real `publish.yml` show run with it not yet observed.
- **T31 plan approval:** Volodymyr approved T31a-d in chat on 2026-11-11. Codex resumes as
  task owner; each subtask requires its own PR and a fresh session.
- **T31a validation:** full bot 679/679 (35 files), core 264/264 and publisher 257/257 pass.
  Workspace typecheck/build, lint and changed-file formatting pass. D1 tests cover insert
  round-trips, duplicates, concurrent/discarded/skipped openings and rollback on either batch
  write failing. Preview/core tests cover missing/hidden names, language-specific numbering
  and unchanged persisted placeholders. Initial sandbox D1 run stalled; unrestricted runs
  passed. A test-only EntryNames inference error was fixed before the successful workspace
  typecheck. No deployment, migrations, production publishing, paid calls, workflows or secrets
  changed. The production contest flag stays off.
- **T30 rollout:** PR #112 merged 2026-11-11 with Volodymyr's OK. Migration 0015 applied to remote
  D1 by Volodymyr (verified: no pending migrations); bot deployed by claude-code from clean `main`,
  Worker `0f645813-aeb5-4b0f-853f-e5d95fafabe6`. First live poll draft not yet observed.
- **Decision 2026-11-11 (Volodymyr):** the Monday poll opening selects the previous calendar
  week's entries (`contestWeek` of opening minus 7 days), so Thursday meeting entries are included.
- **T30 review-fix validation:** full bot suite 674/674 (35 files) passes outside the sandbox.
  Workspace typecheck, bot build, lint, changed-file formatting and staged gitleaks pass. Cron-order tests include
  poll success/failure isolation; real Thursday/Monday schedule, adjacent weeks, tenant isolation,
  DST and year boundaries are covered. Both blocking PR #112 findings are fixed; the two
  non-blocking notes remain assigned to T31. No production migration, deployment, publication,
  paid calls, workflows or secrets changed.
- **T30 validation:** bot cron/preview/announcement/contest/composition 84/84; core 262/262;
  publisher 257/257. Workspace typecheck/build, lint, changed-file formatting and staged gitleaks pass.
  Sandboxed D1 initialization stalled; unrestricted targeted tests passed. Test harness setup
  (allow-list, bot initialization and publish confirmation) was corrected before the final run.
  Migration 0015 adds anonymous tenant/week receipts so concurrent ticks, skipped weeks and
  discarded drafts stay idempotent. Notifications are best effort after the receipt. No remote
  migration, deployment, publishing, paid calls, workflow or secret changes.
- **T28 rollout:** PR #111 merged 2026-11-11 with Volodymyr's OK; bot deployed by claude-code from
  clean `main`, Worker `48923756-675f-4b23-9447-20d3e998e429`; unsigned `/internal/contest-names`
  request returns 401. No migration. First live name lookup not yet observed.
- **T28 validation:** core 262/262; bot names endpoint/preview 37/37; full publisher 257/257.
  Workspace typecheck/build, lint, changed-file formatting, actionlint and staged gitleaks pass.
  Sandbox Miniflare bind failed (EPERM); unrestricted D1 rerun passed. Two duplicate YAML test
  fixtures were corrected. No migration, deployment, production publishing or secret changes.
- **T29 rollout:** migration 0014 applied to remote D1 by Volodymyr 2026-11-11 (verified: no
  pending migrations); bot deployed by Volodymyr from clean `main`, Worker
  `468958bb-f60a-4544-8a9e-ef8c8c1a7b65`. First live v2 callback not yet observed.
- **T29 review notes (non-blocking):** done channels are now rendered on reruns to find IDs, so
  removing a done channel's tenant settings can fail a rerun; IDs map by op index, so a changed
  adapter op list between runs could mismatch IDs.
- **T29 validation:** callback schemas 9/9, bot callback integration 26/26 and full publisher
  249/249 tests pass. D1 tests include repeated v2 upsert and delayed v1 ID preservation;
  publisher tests cover op-kind lookup and completed-ledger reruns. Workspace typecheck/build and
  changed-file ESLint pass. No remote migration or deploy.
- **T27b rollout:** migration 0013 applied to remote D1 by Volodymyr 2026-11-11 (verified: no
  pending migrations); bot deployed by Volodymyr from clean `main`, Worker
  `7d463a14-6b3a-439e-8dc1-552e0354bc89`. Live `/entry` not yet tried.
- **Open questions for Volodymyr:** none.
- **Review note T56 (non-blocking, for the next bot task):** preview detects the unconfirmed
  video by comparing the error message string; export a typed error or predicate from core.
- **Decision 2026-11-11 (Volodymyr):** `entryConsentText` keeps the feminine form; no rewording.
- **Decision 2026-11-11 (Volodymyr):** the 90-day name-deletion promise in the consent text stays;
  until T32 ships, names are deleted manually in D1.
- **T27b implementation:** isolated `/entry` session, revision-bound consent and atomic D1
  insertion; migration 0013, 24-hour transient input retention and routing isolation. Lifecycle:
  docs/contest-entry-session.md. PR #108 DST/mapping notes addressed. No remote changes.
- **T27b review fixes:** foreign commands/buttons clear both transient input and entry routing,
  including completion/expiry markers; post-preview and comment edits receive subsequent text.
  The stale hint includes `/new`; per-update cleanup runs only for entry-related updates.
  Six added regressions failed before the fix; entry/comment/post suites now pass 97/97.
  Final entry-only rerun 14/14; bot typecheck/build, changed-file ESLint, formatting and staged
  secret scan pass. Latest GitHub CI is pending. Consent wording unchanged.
- **T27b original validation:** full bot 642/642 and core 250/250; workspace typecheck/build, lint,
  formatting and staged secret scan passed before review. No remote migration, deployment,
  production publishing, paid calls or secret changes in implementation or review fixes.
- **T27a rollout:** migration 0012 applied to remote D1 by Volodymyr 2026-11-11 (verified: no
  pending migrations); bot deployed by Volodymyr from clean `main`, Worker
  `8b18b4da-9d81-4382-8577-c36939da0e84`.
- **T27a persistence validation:** local D1 6/6, core 246/246, workspace typecheck and changed-file
  ESLint pass. Sandboxed Miniflare could not bind localhost; unrestricted rerun passed.
- **T27a site validation:** site 53/53; final synthetic-endpoint fixture builds 4/4 and legal
  policy 19/19. Workspace build/typecheck, ESLint and formatting pass. Initial sandbox site
  malformed-document diagnostics failed; unrestricted full rerun passed. PR #107 fixes complete.
- **T27a CI:** code head `5ccb2dc`, run 43006564073 passed: bot 634/634, core 246/246,
  site 53/53, publisher 248/248, channels 260/260, stores 46/46, AI 140/140; formatting, lint,
  actionlint, typecheck, build, dry-run and secret scan pass. Redundant full local bot run was
  interrupted after CI passed (no completed local full-suite result). No remote changes.
- **T27 scope approval:** Volodymyr confirmed in chat 2026-11-11: optional consented names in D1,
  no participants' works on the website. No remote migration or deployment performed.
- **T48 rollout:** PR #107 merged 2026-11-11 with Volodymyr's OK (one German DOI mail for both
  languages, Datenschutz and Brevo entity checked against the DPA, live test declined). Site run
  dispatched 2026-11-11 (run 43004941233). Bot deployed by Volodymyr from clean `main` 2026-11-11, Worker
  `3c5ba950-d013-44a0-b456-bf9f26d65cc8`.
- **T48 validation:** site 52/52 and core 234/234; workspace typecheck/build, changed-file ESLint and
  formatting pass. Initial sandbox site run lost malformed-document child diagnostics; unrestricted
  full rerun passed. Provider GET 200; empty non-JS POST 400 JSON with German EMAIL validation.
  No live subscribers, deploy, workflow, production publishing or secret changes. Public PDF copied
  byte-for-byte from the approved local source; two pages, author/creator Faden und Stimmung.
- **Carry-forward review note (PR #106):** The next task touching the comment drafter must bump
  `COMMENT_REPLY_PROMPT_VERSION` (or record a Threads variant id), since the Threads drafter
  appends a 500-byte instruction to `commentReplyPromptV1`.
- **T49e rollout:** bot deployed by claude-code 2026-11-10, Worker
  `c5010485-4881-48c8-a06f-75bb3f24c024`.
- **T49e validation:** channels 260/260; AI drafter 19/19; bot collect/session 47/47 across
  final runs (collect 16/16, session 31/31). Workspace typecheck/build, ESLint and changed-file
  formatting pass. Sandboxed D1 startup stalled; unrestricted runs passed. Initial session runs
  used the old oversized-Threads expectation; final fresh session run passed. No deploy,
  migration, live publishing, paid calls, workflow or production secret changes.
- **T49d rollout:** PR #105 merged (`d0c930f`); migration 0011 applied to remote D1 by Volodymyr
  2026-11-10; bot deployed by claude-code, Worker `6715a397-b2cc-418e-b91c-c5864e4b63a5`.
  Live checks pending: one real Threads comment answered once; the next `threads-token.yml` run
  writes both GitHub and Worker copies.
- **T49d validation:** channels 256/256 plus final Threads suites 42/42; publisher 248/248 plus
  final rotation script 8/8; full bot 624/624 (one worker); legal rendering 16/16.
  Workspace typecheck/build, ESLint, formatting and actionlint pass.
  Initial sandbox D1 run stalled; unrestricted changed suites passed. No deploy, remote migration,
  live comments, paid calls or production secrets changed.
- **T26d rollout:** bot deployed by Volodymyr 2026-11-10, Worker
  `f6782d60-5f33-4733-87e2-d5407b54fd68`. First refresh run succeeded 2026-11-10 16:16 UTC
  (run 42852781111, log clean, recorded in PR #104). Remaining: first live Threads post per
  docs/threads-runbook.md (also checks the publish with a refreshed token). H18 re-issued the
  token 2026-11-10 16:16 UTC (expires 2027-01-09); the weekly run Mon 07:23 UTC refreshes it.
- **T26d validation:** publisher 246/246, channels full suite 249/249 before consolidating the polling
  regression into an existing test; final Threads suite 32/32; bot preview 30/30.
  Workspace typecheck/build, ESLint, Prettier and actionlint pass; new validator/script cases 17/17
  cover expiry, invalid responses, HTTP/network/JSON failures, masking order and secret stdin.
  No live refresh, production secret change, publishing or deployment. Live acceptance remains pending.
- **T26c rollout:** PR #103 merged 2026-11-10 with Volodymyr's OK. Bot deploy after the merge was
  blocked for claude-code by the auto-mode classifier; Volodymyr deploys manually
  (`pnpm -C apps/bot run deploy` from clean `main`) and the Worker version goes below.
  First live Threads post and runbook checks (docs/threads-runbook.md) still pending.
- **T26c validation:** workspace typecheck/build, ESLint, Prettier, actionlint and dry-run pass;
  channels 248/248, core 234/234, publisher 229/229. Bot: full 611/612 (pre-fix channel order),
  final changed suites 96/96 (--maxWorkers 1); all 612 covered across runs. Sandbox Miniflare/tsx
  could not start; unrestricted runs passed. Publisher needed a 30s timeout. No live calls or deploy.
- **T49c3 rollout:** PR #102 merged 2026-11-10 with Volodymyr's OK; public Datenschutz shows the
  comments paragraph, review notes kept in an HTML comment. Volodymyr applies migration 0010 to
  remote D1 (applied by Volodymyr 2026-11-10); bot deployed by claude-code the same day.
- **T49c3 behavior:** explicit reply rejections reopen; ambiguous sends remain blocked, then are
  quarantined as skipped after one hour with an author warning. Handled reader text is erased;
  dedupe ids remain until 30-day cleanup. Edit arms are durable and expire after 30 minutes.
- **T49c3 validation:** workspace typecheck, ESLint, Prettier and staged gitleaks pass;
  channels 216/216, legal rendering 16/16 and site fixture builds 4/4. Full bot run:
  603/605; two newly added sanitization tests used the pre-fix transform cache after
  the guard was added mid-run. Final fresh changed suites pass 45/45 (all 605 bot tests covered across runs, --maxWorkers 1).
  Sandbox Miniflare stalled; unrestricted D1 runs work. Site malformed-work diagnostics
  failed in the sandbox and passed unrestricted. No paid calls, live replies or remote changes.
- **T49c2b live:** migration 0009 applied to remote D1 by Volodymyr; bot deployed 2026-11-09.
  Volodymyr accepted collecting before the F34 Datenschutz paragraph (T49c3) and the token scope check (2026-11-09).
  The first tick without a watermark drafts (paid) and cards every comment of the last 30 days
  on the 25 newest posts per network.
- **T49c2b validation:** all 584 bot tests covered across runs (full 582/584, corrected final
  changed suites 45/45, --maxWorkers 1); channels 210/210. Workspace typecheck, ESLint,
  Prettier and staged secret scan pass. Sandbox Miniflare stalled; unrestricted runs completed.
  No deployment, remote migration, paid calls, publishing or secret changes.
- **T49c2a validation:** bot 575/575 (--maxWorkers 1), including 16 local D1 store
  tests; AI 139/139 and channels 209/209. Workspace typecheck, ESLint, Prettier
  and staged secret scans pass. Sandboxed Miniflare initialization stalled;
  unrestricted full bot rerun passed. No deploy, remote migration, paid calls,
  live publishing or secret changes. Original WIP branch remains intact.
- **Bot Worker:** `c5010485-4881-48c8-a06f-75bb3f24c024` (after PR #106, 2026-11-10, deployed by claude-code).
- **Blocked on:** nothing for T48: H15 done 2026-11-11 (Brevo account, domain auth, sender, list, lead-magnet PDF). T26c unblocked: Threads secrets are in GitHub Secrets since 2026-11-09.
- **Open questions for Volodymyr:** author should reread the changed analytics paragraph in the Datenschutzerklärung; draft
  retention policy remains open; idea "real model show without AI label" recorded under Later in
  docs/03-tasks.md, needs a spec decision. F34 closed 2026-11-15: Volodymyr confirmed the
  comments paragraph in the Datenschutzerklärung; he waived the live per-network reply check
  (do not raise it again). The Instagram token (local `.env`, System User, never expires) carries
  `instagram_manage_comments` (debug_token, 2026-11-15).
- **T49b validation (PR #98):** channels 205/205 (22 new comments tests — list posts
  /comments/reply per network, watermark as unix `since`, paging bound + early stop,
  malformed pages/reply, per-call 429 retry + exhaustion, 190 refresh once per run,
  empty-secret and argument validation, no reader data in errors), core 233/233.
  Workspace typecheck/build, `eslint .`, `prettier --check .` and staged gitleaks pass.
  New optional `ChannelAdapter.comments` port + shared `meta/comments.ts`; Instagram
  (`/{user}/media`, `/{media}/comments`, `/{comment}/replies`) and Facebook
  (`/{page}/feed` our-posts-only, `/{post}/comments` reader-only, `/{comment}/comments`).
  Mocked Graph API only — no live Meta calls, no deploy, no secret or workflow changes.
- **T49a validation (PR #97):** channels 183/183 (new: renderFacebookShow rejects 0 and 11
  show images at render time), bot 559/559 with `--maxWorkers 1` (new: 6 Facebook-block preview
  tests — caption length + clickable canonical link line, no-link state, three skip reasons,
  absent settings), publisher 220/220 (push counts now 1 per run; the push-rejection test
  rewritten: a rejected push fails the first Meta channel — Instagram — and the ledger-driven
  resume delivers Facebook), core 233/233. Workspace typecheck, `eslint .`, `prettier --check .`
  pass. The T49 split (T49a-T49c) is recorded in docs/03-tasks.md (`6cf5552` on main).
  No workflow, secret, tenant-config, deploy or live-call changes.
- **T26b validation:** channels 181/181 (new: facebook-render 26, facebook-adapter 19; the
  Instagram adapter refactored onto the shared MetaGraphClient with its 47 tests unchanged and
  green), publisher 220/220 (new facebook-publish 7: plain raw-GitHub URLs, no framed copies,
  push gating, delivery- and push-failure isolation, ledger re-run skip, show-copy URLs;
  instagram-publish updated for the facebook-enabled tenant), core 233/233 (facebook schema key +
  language guard), bot 553/553 (work-session announce-yes lists all three channels; full suite
  green only with `--maxWorkers 1` — default workers hit random 5s timeouts from contention),
  site 50/50, ai 121/121, stores 46/46. Workspace typecheck/build, eslint, changed-file prettier
  and staged gitleaks pass; publish.yml parses (actionlint runs in CI). Mocked Graph API only — no
  live Meta calls, no deploy, no secret changes.
- **T26a3 validation:** channels 136/136 (new: call-level 429 retry keeps earlier carousel children,
  link_preview_options on text messages, site-excluded show renders without the show link), publisher
  213/213 (new: URL builder, real-sharp 1080x1350 framing, runPublish/runCopyShow wiring with mocked
  adapters, push gating and push-failure isolation), core 232/232, bot 553/553 (full suite green only
  with `--maxWorkers 1` — default workers hit random 5s timeouts from contention; each failing file
  passes in isolation), site 50/50, ai 121/121. Workspace typecheck/build, eslint, actionlint,
  changed-file prettier and staged gitleaks pass. Mocked Graph API only — no live Meta calls, no
  deploy, no secret changes.
- **T47f validation:** transport suite passes 10 consecutive local runs (55/55 each, real D1/R2); show-session 46/46 and publisher callback 10/10 pass. Workspace typecheck/build, lint and changed-file formatting pass. The target test now allows 30 seconds for sequential storage operations and bounded R2 throttle retries. Work callback coverage pins the transient publication projection; the discarded awaited-work condition is named. Initial non-TTY Miniflare runs stalled and were interrupted; TTY runs completed. The initial concurrent callback run timed out; final rerun used a 30-second CLI limit after correcting the new expected work kind. No deployment, production publishing, workflows, migrations, paid calls or secrets changed.
- **Viability check (2026-11-04):** goal order changed to audience and business first, portfolio as by-product; checkpoints after 4 shows (~mid-December) and 2027-01-21; legal safety first. Record: docs/00-interview.md round 6, spec v7 section 14.
- **POSSE discussion, round 1 answered (2026-10-30):**
  1. Why own-site-first: (c) the author's future business + (d) portfolio.
  2. Domains Volodymyr owns: eko-flow.de, couchhelp.eu, coachhelp.de. None matches a crafts brand;
     fadenundstimmung.de and faden-und-stimmung.de are free (whois 2026-10-30).
  Findings so far: content already lands in Git first and the site is planned from it (ADR 011), so
  POSSE means (1) moving T35 site scaffold ahead of T26-T34, (2) a new feature: every channel post links
  to its canonical site URL (post id is stable, URL known before the rebuild), (3) a custom domain.
  Fediverse adapter is a later option. Outcome goes into spec/tasks after round 2.
- **Round 2 answered (2026-10-30):** business name = «Faden und Stimmung» (so domain candidate
  fadenundstimmung.de); social audience may widen to all German-speaking regions (DACH). The site is
  the author's own "model agency": regular shows of her works worn/presented by AI-generated models.
  The circle may get a small section or none. Extends spec v5 vision ("site presents the author and
  her collections like a small agency").
- **Round 3 answered (2026-10-30, corrected):** only real works are shown (no fully generated
  items): clothing decorated with the author's embroidery, embroidered pillows, her embroideries,
  small appliqués and small accessories. Implies try-on/compositing from real photos, AI label on
  every image. Three show templates: worn (embroidered clothing), held/close-up (appliqués,
  accessories), interior scene (pillows, embroideries).
- **Round 4 answered (2026-10-30):** format accepted: one show = one work, 3-5 images + 1 short
  video, every 1-2 weeks, author sends 2-3 photos to the bot, approves like any post, published to the
  site first, then copied to Instagram and Telegram.
- **Round 5 answered (2026-10-30):** order accepted: (1) site scaffold + domain with real photos and
  existing posts, canonical links from channel posts; (2) AI show pipeline; (3) Instagram (T26-T34) as
  a copy of the site, DACH audience.
- **Round 6 answered (2026-10-30):** site languages: German default (DACH, search), Ukrainian under
  /uk/ via the existing translation step, no English for now.
- **Round 7 answered (2026-10-30):** one page /kreis/ (what, when, where, Telegram link), no
  participants' works or contest results on the site. The whole site targets all German-speaking
  regions (DE/AT/CH), not Landshut: the circle is local, but its work is shown to everyone. Search
  focus = brand and works, not local keywords.
- **Round 8 answered (2026-10-30):** AI budget 20 EUR/month target with 5 EUR tolerance: the bot
  warns the operator at 20 EUR, stops new shows at 25 EUR until next month. The bot shows the
  bookkeeping: a cost command for the operator (spent this month, per show, per service, left) plus
  a monthly summary on the 1st. Prices still to verify in the show-pipeline task.
- **Round 9 answered (2026-10-30):** 2-3 fixed fictional adult models for now; models and their
  number must be changeable (config, not code). Looks and names decided in the show-pipeline task.
- **Discussion closed.** Next: spec v6 + tasks v4 from rounds 1-9 for Volodymyr's approval.
  Domain fadenundstimmung.de registered by Volodymyr at INWX (2026-10-30). Zone added in Cloudflare
  (Free) and nameservers switched at INWX to dahlia/khalid.ns.cloudflare.com (2026-10-30, verified
  with dig). Zone confirmed Active (Free, full DNS). Spec v6 + tasks v4 drafted: docs/01-spec.md, docs/03-tasks.md (order: T35, T39-T42, T36, T43-T46, then Instagram and contest). Human tasks now: H13 (photos of 3 works), H10 (Pages project).

## Reminders
- T26a2 (PR #94): channels 133/133 (26 new: instagram-adapter 20, meta-token 6), core 232/232,
  publisher 191/191; workspace typecheck/build, lint, changed-file formatting and staged gitleaks
  pass. Mocked Graph API only — no live calls, no real secrets, no deploy, no workflow changes.
- T50: core 232/232, site 50/50 (incl. new group-link build test), workspace typecheck/build, lint and changed-file formatting pass; staged gitleaks clean. Site builds with and without `site.groupUrl`; the real config sets the group invite `https://t.me/+Q7txJldGFzh0Wy` (valid per its t.me page, read from Volodymyr's screenshot — he double-checks the characters). The site fixture tenant drops the real link like it drops the circle. One CI run failed on exactly that leak; fixed in `92a9265`, CI green on PR #90. No bot, D1, publisher, workflow, deploy or secret change. Rules (DE/UK) and the Datenschutzerklärung group paragraph are drafts for the author / Volodymyr.
- T47b PR #84 fixes: show approval, published callback and draft-store suites 74/74; bot typecheck/build, workspace lint and changed-file formatting pass. Both initial approve and frozen dispatch retry persist approvalChatId; non-free posts omit site links; failed Telegram notices log only HTTP status. The unwritten extras.siteExcluded check was removed; site exclusion propagation remains T47d. No deployment, production publication, migrations, workflows, paid calls or secret changes.
- T47b validation: 124 targeted bot tests covered across runs (final callback/preview 21/21), publisher 180/180 plus final publish 7/7; workspace typecheck/build, lint, changed-file formatting and staged gitleaks pass. Initial sandbox bot invocation selected the full suite and was stopped after local-service initialization stalls; targeted D1 suites passed outside the sandbox. Publication result uses the approving chat captured atomically with the publishing claim; shows now capture approvalChatId on both initial consent and retry. Callback notices are at most once: failure or interruption after the state transition is not retried. Config failure falls back to a result without a link and a preview without settings. No deployment, production publishing, workflows, migrations, paid calls or secret changes.
- T47a validation: 147 targeted bot tests covered across runs (final bot handler rerun 52/52); work-session also passed in the earlier targeted run. Core 215/215 and site 46/46 pass; workspace typecheck/build, lint, changed-file formatting and staged gitleaks pass. Earlier in-flight bot runs loaded the pre-fix handler/old hand-off assertion; the final handler rerun verifies publication winning after edit lookup. Sandboxed Miniflare stalled and Astro child diagnostics were unavailable; integration tests ran outside the sandbox. Site fixture URLs now satisfy the new equality guard. No deployment, production publishing, migrations, workflows, paid calls or secret changes.
- T47g validation: channels 68/68, core 214/214, site 46/46 and publisher 180/180 pass. Workspace typecheck/build, lint and changed-file formatting checked. The sandboxed site malformed-document test lost child-process diagnostics; unrestricted full rerun passed. Site fixture checks every generated HTML page and localized post/work/show detail links; Telegram tests cover optional settings, caption/message limits and persisted show-copy footer. No deployment or production publishing.
- T41b validation: site 46/46, publisher 180/180, core 213/213; workspace typecheck/build, lint, formatting and actionlint pass. Sandboxed site malformed-document test lost child-process diagnostics; unrestricted full rerun passed. Initial concurrent tests hit five-second timeouts; publisher passed with one worker and 30-second limit. Existing publisher test File type mismatch fixed by inferred narrowing. No deploy, publishing or paid calls. PR #80 commit 89640da code review recorded in review-notes.md.
- T44e11 review-fix validation: full bot 505/505 and publisher 180/180 tests pass; workspace typecheck/build, lint and changed-file formatting pass. Sandbox transport run could not bind Miniflare (EPERM); full bot suite passed outside the sandbox. Only the explicit bounded finish response `unfinished job` gets a typed rejection; other Worker 409 errors retain the generic message and ambiguous delivery keeps successful execution green. Two real D1/R2 Worker regressions cover both paths. No deployment, workflows, paid calls, migrations, Worker runtime or secrets changed.
- PR #78 review fix: failed finish callbacks now use `retry`, collecting uses `start`, other states omit resume. Two D1-backed session tests route the actual finish notification button for paid-gate and failed outcomes through the bot. Session 48/48, notification 8/8 and publisher finish 4/4 tests pass; bot/publisher typecheck and changed-file lint/format pass. Ready-notification failures leave successful generation/recovery green; finish nonce idempotence is documented inline. No deploy, production dispatch, paid calls, workflows or secrets changed in this fix.
- T44e10 validation: transport 48/48 across the full 47-test rerun and one added pending-grant test; approval 13/13, notification 5/5, publisher 177/177 pass. Workspace typecheck/build, changed-file lint/format, actionlint and staged secret scan pass. Initial new media test exceeded the default five-second timeout and contaminated a later assertion; the corrected full transport rerun passed. Sandbox Miniflare bind was denied; integration runs passed outside the sandbox. Finish claims delivery before Telegram (at most once); ambiguous delivery is not retried automatically. No deploy, production dispatch, paid calls, migrations or secret/var changes.
- T44e9: 51/51 targeted approval/transport tests passed with local D1/R2; final backfill regressions 2/2 passed after executor failure reporting. Workspace typecheck/build and changed-file lint/format pass; bot/publisher typecheck passed after executor failure reporting. Initial accidental full-suite run was stopped after an unrelated show-start concurrency failure. No deployment, workflows, paid calls or production bucket settings changed.
- T44e8 validation: approval/transport 50/50 plus the added dispatch-lease test 1/1 pass with local D1/R2. Mixed evidence sends no documents, failed dispatch retries, repeated refresh dispatches once, concurrent refresh and interrupted lease recovery are covered. Workspace typecheck/build and changed-file lint/format pass. The initial sandbox full-suite invocation was stopped after Miniflare failures; targeted unrestricted runs passed. No deployment, production dispatch, paid calls, workflows or secret changes.
- T44e7 validation: transport 37/37, approval and draft flow 58/58 pass with local D1/R2 and real marked media. Workspace typecheck/build, lint, changed-file formatting and staged gitleaks pass. Initial sandbox run could not initialize Miniflare; unrestricted targeted suites passed. The new test covers missing attestations, a fresh recovery job, unchanged attempts/cost rows, four document uploads, approval offered and tampered media rejection. No production backfill, deployment, paid calls, workflows, migrations or secret/var changes.
- PR #74 review fixes: grouped routing outputs and configured Git identity before both rebase/push loops. actionlint v1.7.12 with ShellCheck v0.11.0, workflow tests 11/11 and changed-file formatting pass. CI caught missing step env in the shell integration harness; the harness now passes the workflow env. Publisher 175/175 and publisher typecheck pass locally; full GitHub CI passed on `cfa7c6c` (run 41640589460). No deployment or publishing run.
- T46c validation: publisher 175/175 tests pass; workspace typecheck/build, lint, formatting and actionlint pass. Workflow guards/routing and a local Git remote with failed-progress push, fresh checkout and resumed copies are covered. Recovery and separately authorized smoke procedure: docs/show-copies.md. No remote deployment, dispatch, paid generation or production secret changes.
- T46b validation: publisher 160/160 plus the added operation-commit interruption case pass; channels 64/64, core 213/213 and stores 45/45 pass. Workspace typecheck/build, lint and formatting pass. Stored marked PNG/MP4 bytes, real Git ledger commits, failure/resume, config drift, tenant/progress guards and site callbacks are covered. Recovery: docs/show-copies.md. No workflow, deployment, production publishing, paid call or secret changes.
- T46a validation: channels 63/63 and core 213/213 tests pass; workspace typecheck/build, lint and formatting pass. Publisher 137/137 passes with one worker and a 30-second timeout after an initial 136/137 run with one timeout during concurrent build. Tests assert unchanged uploaded PNG/MP4 bytes using structural fixtures, not real Telegram playback or server-side preservation. No production publishing, paid calls, workflow, deployment or secret changes.
- PR #71 review: CI passed; local site tests 29/29 and site typecheck passed. The sandboxed run had one child-process diagnostic failure; the unrestricted rerun passed. MIME guard, indexed image alt text and latest-show selection reviewed. No workflow, secret, deployment or production changes.
- T45 validation: site 29/29 tests, workspace typecheck/build, lint, formatting and staged secret scan pass. Fixture builds cover localized show pages, AI captions, persona/work links, latest-show selection, escaping and byte-preserved PNG/MP4 delivery. Structural media fixtures do not test playback or re-verify markers; publisher verification remains the publication gate. No workflows, deployment, paid calls or production settings changed.
- T44e6c validation: full bot suite 479/479 and publisher 137/137 pass, including five new production-adapter publication integration cases with real local D1/R2, marked PNG/MP4 and Git commits. Workspace typecheck/build, lint, formatting and staged secret scan pass. Tests cover downloaded marker stripping/tampering, immutable dispatch and callback retries, persistence recovery, work linkage and tenant isolation. No runtime code, dependencies, workflows, secrets/vars, migrations, remote setup, deployment or paid calls changed. Parent T44e6/T44e gates await independent combined review; rollout checklist and evidence map: docs/show-deployment.md.
- T44e6b validation: 146/146 targeted bot tests pass (approval, session, verification transport, D1, runner and callback), including 11 new author-approval tests. Workspace typecheck/build, lint, formatting and staged secret scan pass. Initial full runs were interrupted; targeted real-media transport tests completed successfully. No deployment, paid calls, workflows, production secrets/vars or migrations changed. Approval consumes verified media sequentially; marker declaration constants remain duplicated in core/publisher for future cleanup.
- T44e6a validation: bot 463/463, core 213/213, publisher 137/137 and AI 117/117 pass; workspace typecheck/build, lint, formatting and staged secret scan pass. Signed verification evidence and current-generation resolution are implemented; approval/publication remain T44e6b/c. No deployment, paid calls, production secrets/vars, workflows or migrations changed.
- T44e5c validation: all 459 bot tests covered across runs (initial full run 457/458 with one invalid new fixture; corrected changed suites 120/120 plus final cancellation-journal test 1/1). AI 117/117, publisher 137/137; workspace typecheck/build, lint, format and staged secret scan pass. No deployment, paid calls, production secrets/vars, workflows or migrations changed.
- T44e5b validation: full bot run passed 452/453 with one invalid new fingerprint fixture; after correcting that fixture, the entire transport suite passed 29/29 (all 453 tests covered across the runs). Workspace typecheck/build, lint, formatting and staged secret scan pass. No deploy, paid call, workflow, secret or migration changes.
- T44e4c validation: bot 401 tests pass, including explicit start, private snapshots, stale/concurrent input, failed preparation/dispatch retry and signed Worker handoff. Workspace typecheck/build, lint, formatting and staged gitleaks scan pass. No deploy, paid calls, secrets/vars or migrations changed.
- T44e4a validation: bot 368 tests and core 213 tests pass; workspace typecheck/build, lint, formatting and staged secret scan pass. Selection only: no generation dispatch, paid calls, workflow changes, migration or deploy.
- T44e3 validation: full bot suite 350 tests; final transport suite 27 tests (three originals and real fal adapter with mocked HTTP); publisher 137 and AI 116 tests pass. Workspace typecheck/build, lint, format and actionlint pass. No paid calls or deploy.
- T44e1 review-fix validation: bot 324 tests and core 213 tests passed; workspace typecheck, lint and format passed. Five invalid-billing cases assert an unchanged draft and a successful corrected retry; a controlled stale-callback interleaving verifies that another draft can acquire the tenant lock. Commit secret scan passed.
- T44d3 validation: publisher 137 and bot 303 tests pass (bot uses `--maxWorkers 1` locally); format, lint, workspace typecheck/build and actionlint pass. Real PNG/JPEG/WebP and MP4 tests cover per-frame labels, metadata tampering, retries and separate R2 persistence. No paid calls or deploy.
- If `main` ever gets branch protection or a ruleset, allow `github-actions[bot]` to push (content/ only), otherwise publish cannot commit. Checked at the T11 merge (2026-10-24): `main` is not protected.
- Bot deploy: `cd apps/bot && pnpm run deploy` (`pnpm deploy` is a built-in pnpm command). Apply D1
  migrations first: `pnpm run db:migrate`.
- pnpm is not in /usr/bin on this machine; Kimi Code uses `~/.local/bin/pnpm` (12.14.0). Node is v22.23.2 (`.nvmrc` = 22).

- T47e validation: 89 targeted bot tests covered across runs (initial run 88/89; corrected discarded-work reader fixture passed its final targeted rerun); publisher callback 8/8 and core 222/222 pass. Workspace typecheck/build, lint and changed-file formatting pass. Initial sandbox D1 run stalled and was interrupted; unrestricted targeted suites completed. No deployment or production publishing. Optional callback field requires the updated bot before excluded production publishing; reviewer deploys after merge.

## Review notes carried forward
Moved to docs/review-notes.md (ADR 009). Read it only when your task touches an area it names.

## Decisions so far
- Interview: docs/00-interview.md (rounds 0-4, confirmed).
- Spec: docs/01-spec.md v4 (approved 2026-10-21): product readiness N1-N9, poll-based work of the week.
- Architecture: docs/02-architecture.md v2 + ADR 001-008 (approved 2026-10-21).
- Tasks: docs/03-tasks.md v2 (approved 2026-10-21); v3 approved 2026-10-28 (T25-T38). T00-T21 and T25 done (MVP live 2026-10-27; T21 merged as PR #31). History: `git log --merges` / GitHub PRs.
- Merge rule (2026-10-22): the reviewer agent merges task PRs; sensitive PRs need Volodymyr's OK (AGENTS.md).
- Toolchain note (T01): TypeScript pinned to ^5.9 because typescript-eslint does not support TS 7 yet.
- Research: docs/research/001-market-scan.md, 002-contests.md
- Agent context budget, no code graph: ADR 009 (2026-10-27).
- Spec v5 approved 2026-10-28; architecture v3.1 + ADR 010-014 approved 2026-10-28 after review:
  docs/reviews/2026-10-28-v5-review.md (approve with changes, B1-B3).
