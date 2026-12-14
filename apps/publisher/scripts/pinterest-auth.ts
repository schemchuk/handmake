// Local helper (H20): the Pinterest OAuth flow, recorded for the Standard access demo video,
// and later the production refresh token.
// Usage: pnpm -C apps/publisher exec tsx scripts/pinterest-auth.ts [--production]
// Asks for the app secret (input hidden, never written to disk), opens Pinterest's consent
// page, exchanges the code, lists the boards and creates one Pin with a work from the site.
// The refresh token is printed once to this terminal only when --production is given.
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline';

const appId = '1643753';
const redirectUri = 'http://localhost:8085/';
const scope = 'boards:read,boards:write,pins:read,pins:write,user_accounts:read';
const production = process.argv.includes('--production');
const api = production ? 'https://api.pinterest.com/v5' : 'https://api-sandbox.pinterest.com/v5';
const demoWork = {
  title: 'Arbeit von Ljuba',
  description: 'Handarbeit aus unserem Kreis. Mehr Arbeiten auf fadenundstimmung.de',
  link: 'https://fadenundstimmung.de/posts/01m79ykb8cdgrx6k29htysnzja/',
  image: 'https://fadenundstimmung.de/media/01m79ykb8cdgrx6k29htysnzja/photo-1.jpg',
};

const askHidden = (question: string) =>
  new Promise<string>((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void };
    out._writeToOutput = (s: string) => {
      if (s.startsWith(question)) process.stdout.write(question);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer.trim());
    });
  });

const appSecret = await askHidden('Pinterest app secret: ');
if (!appSecret) throw new Error('No app secret given');

const state = randomBytes(24).toString('base64url');
const auth = new URL('https://www.pinterest.com/oauth/');
auth.search = new URLSearchParams({
  client_id: appId,
  redirect_uri: redirectUri,
  response_type: 'code',
  scope,
  state,
}).toString();

const code = await new Promise<string>((resolve, reject) => {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', redirectUri);
    const got = url.searchParams.get('code');
    if (url.searchParams.get('state') !== state || !got) {
      res.writeHead(400).end('Pinterest did not return a valid code. Check the terminal.');
      server.close();
      reject(
        new Error(`OAuth failed: ${url.searchParams.get('error') ?? 'state or code missing'}`),
      );
      return;
    }
    res
      .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      .end('<h1>Faden und Stimmung is connected to Pinterest.</h1><p>You can close this tab.</p>');
    server.close();
    resolve(got);
  });
  server.listen(8085, 'localhost', () => {
    console.log(
      `Opening Pinterest to authorize the app (${production ? 'production' : 'sandbox'})…`,
    );
    execFile('xdg-open', [auth.toString()], () => {});
  });
});

const basic = `Basic ${Buffer.from(`${appId}:${appSecret}`).toString('base64')}`;
const call = async (path: string, init: RequestInit = {}, accessToken?: string) => {
  const res = await fetch(`${api}${path}`, {
    ...init,
    headers: {
      Authorization: accessToken ? `Bearer ${accessToken}` : basic,
      ...(init.headers ?? {}),
    },
  });
  const body = (await res.json()) as Record<string, unknown>;
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status} ${JSON.stringify(body)}`);
  return body;
};

const token = await call('/oauth/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    continuous_refresh: 'true',
  }),
});
const accessToken = String(token.access_token);
console.log(`Access granted, scopes: ${String(token.scope)}`);

const account = await call('/user_account', {}, accessToken);
console.log(`Account: ${String(account.username)}`);

const boards = (await call('/boards?page_size=25', {}, accessToken)).items as {
  id: string;
  name: string;
}[];
let board = boards.find((b) => b.name === 'Faden und Stimmung');
if (!board) {
  board = (await call(
    '/boards',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Faden und Stimmung', privacy: 'PUBLIC' }),
    },
    accessToken,
  )) as { id: string; name: string };
  console.log(`Board created: ${board.name} (${board.id})`);
} else {
  console.log(`Board: ${board.name} (${board.id})`);
}

const pin = await call(
  '/pins',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      board_id: board.id,
      title: demoWork.title,
      description: demoWork.description,
      link: demoWork.link,
      media_source: { source_type: 'image_url', url: demoWork.image },
    }),
  },
  accessToken,
);
console.log(`Pin created: https://www.pinterest.com/pin/${String(pin.id)}/`);

if (production) {
  console.log(`\nPINTEREST_BOARD_ID=${board.id}`);
  console.log(`PINTEREST_REFRESH_TOKEN=${String(token.refresh_token)}`);
}
