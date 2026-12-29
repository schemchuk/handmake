// One-off local helper (T88): get a TikTok refresh token for @fadenundstimmung5.
// Usage: pnpm -C apps/publisher exec tsx scripts/tiktok-auth.ts
// Reads TIKTOK_CLIENT_KEY and TIKTOK_CLIENT_SECRET from the environment (the sandbox pair
// of the TikTok app "Faden und Stimmung"). The account must be a target user of that
// sandbox. After consent TikTok returns to the site; paste the full address from the
// browser here. The refresh token goes straight into the GitHub Secret
// TIKTOK_REFRESH_TOKEN and is never printed.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const redirectUri = 'https://fadenundstimmung.de/';
const scope = 'user.info.basic,video.upload';
const clientKey = process.env['TIKTOK_CLIENT_KEY']?.trim();
const clientSecret = process.env['TIKTOK_CLIENT_SECRET']?.trim();
if (!clientKey || !clientSecret) throw new Error('Set TIKTOK_CLIENT_KEY and TIKTOK_CLIENT_SECRET');

const state = randomBytes(16).toString('hex');
const auth = new URL('https://www.tiktok.com/v2/auth/authorize/');
auth.search = new URLSearchParams({
  client_key: clientKey,
  scope,
  response_type: 'code',
  redirect_uri: redirectUri,
  state,
}).toString();
console.log('\nOpen this link logged in as @fadenundstimmung5 and allow access:\n');
console.log(auth.toString() + '\n');

const rl = createInterface({ input: process.stdin, output: process.stdout });
const pasted = (
  await rl.question('Paste the full address the browser shows after consent: ')
).trim();
rl.close();
const back = URL.canParse(pasted) ? new URL(pasted).searchParams : new URLSearchParams();
const code = back.get('code');
if (back.get('state') !== state || !code)
  throw new Error('Not the address for this consent; run again');

const response = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
  }),
});
const token = (await response.json()) as {
  access_token?: string;
  refresh_token?: string;
  scope?: string;
  error?: string;
};
if (!response.ok || !token.refresh_token || !token.access_token)
  throw new Error(`Token exchange failed: HTTP ${response.status} ${token.error ?? ''}`);
if (!token.scope?.split(',').includes('video.upload'))
  throw new Error('The consent lacks video.upload; allow it on the TikTok page');

const info = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=display_name', {
  headers: { Authorization: `Bearer ${token.access_token}` },
});
const user = (await info.json()) as { data?: { user?: { display_name?: string } } };
console.log(`TikTok account: ${user.data?.user?.display_name ?? '(unknown)'}`);

const stored = spawnSync('gh', ['secret', 'set', 'TIKTOK_REFRESH_TOKEN'], {
  input: token.refresh_token,
  stdio: ['pipe', 'inherit', 'inherit'],
});
if (stored.status !== 0) throw new Error('gh secret set failed');
console.log('Stored as GitHub Secret TIKTOK_REFRESH_TOKEN.');
