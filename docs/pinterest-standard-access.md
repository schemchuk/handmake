# Pinterest Standard access (H20, last step)

Why: the app (ID 1643753) has Trial access only. Trial pins go to the sandbox, which only
the account owner sees, so the public profile is empty. Standard access lets the bot publish
real Pins.

Pinterest wants a screen recording that shows the OAuth flow and the app creating a Pin
(https://developers.pinterest.com/docs/key-concepts/access-tiers/).

## 1. Record the demo video (about 1 minute)

Before recording: log in to pinterest.com as the business account `@fadenundstimmung`
(larisash11+pinterest@gmail.com) in the default browser; have the app secret ready
(developers.pinterest.com → My apps → Publisher → App secret).

1. Start a screen recording of the whole screen (Spectacle: Meta+Shift+R, or OBS).
2. In a terminal in the repo:
   `pnpm -C apps/publisher exec tsx scripts/pinterest-auth.ts`
3. Paste the app secret (it is not shown on screen) and press Enter.
4. The browser opens Pinterest's "Give access" page. Click **Give access**.
5. The tab says "Faden und Stimmung is connected to Pinterest". Switch back to the terminal:
   it shows the account, the board and "Pin created: https://www.pinterest.com/pin/…".
6. Open that Pin link in the browser, so the Pin is on screen. Stop recording.

If something fails, the terminal prints Pinterest's error. Send it to Claude Code.

## 2. Fill the upgrade form

developers.pinterest.com → My apps → Publisher → **Upgrade** (Standard access). Answers in
English; the Ukrainian line under each is only for you.

**What does your app do?**

> Faden und Stimmung is a non-profit handicraft circle in Germany. Members send photos of
> their finished work (knitting, crochet, sewing) to our Telegram bot. After a human approves
> the post, the bot publishes it to our own website fadenundstimmung.de and to our own social
> accounts. The app creates one Pin per approved work on our own board "Faden und Stimmung",
> with a photo or short video and a link back to the work on our website.

_Що робить застосунок: гурток рукоділля в Німеччині; учасниці шлють фото робіт боту; після
схвалення людиною бот публікує на наш сайт і в наші соцмережі; на Pinterest створює один пін на
роботу на нашій дошці з фото або відео і посиланням на сайт._

**Who will use it?**

> Only our own business account @fadenundstimmung. No other Pinterest users log in to the app.

_Хто користується: тільки наш бізнес-акаунт, інші користувачі не логіняться._

**Which endpoints / scopes?**

> boards:read, boards:write, pins:read, pins:write, user_accounts:read. We call
> POST /v5/pins (image and video Pins), POST /v5/media and GET /v5/media/{id} for video
> upload, GET /v5/boards, and POST /v5/oauth/token to refresh the token.

_Які дозволи і виклики: дошки і піни (читати/писати), акаунт (читати); створення пінів,
завантаження відео, оновлення токена._

**How do you store data?**

> We store only the refresh token, encrypted as a GitHub Actions secret. We store no
> Pinterest user data. Privacy policy: https://fadenundstimmung.de/datenschutz/

_Що зберігаємо: лише refresh-токен у зашифрованих секретах GitHub, жодних даних
користувачів Pinterest._

Attach the video from step 1 and submit. Review takes several days; the answer comes by email.

## 3. After approval (Claude Code)

1. Run `pnpm -C apps/publisher exec tsx scripts/pinterest-auth.ts --production`, click
   Give access; it prints `PINTEREST_BOARD_ID` and `PINTEREST_REFRESH_TOKEN` (production).
2. Replace those two GitHub secrets, set `sandbox: false` in
   `config/tenants/faden-und-stimmung.yaml`, put the footer link back (PR #233 hid it).
3. Republish recent works to Pinterest so the board is not empty.
