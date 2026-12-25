import { spawnSync } from 'node:child_process';

/** Writes a rotated refresh token back to the repo's GitHub Secret `name`. */
export async function saveRefreshTokenSecret(
  name: string,
  label: string,
  token: string,
  env: NodeJS.ProcessEnv,
) {
  if (env['GITHUB_ACTIONS'] === 'true') {
    const escaped = token.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
    process.stdout.write(`::add-mask::${escaped}\n`);
  }
  const secretWriter = env['SECRETS_WRITE_TOKEN'];
  const repo = env['GITHUB_REPOSITORY'];
  if (!secretWriter || !repo) throw new Error(`${label} refresh token storage is not configured`);
  const result = spawnSync('gh', ['secret', 'set', name, '--repo', repo], {
    input: token,
    env: { PATH: env['PATH'], GH_TOKEN: secretWriter },
    stdio: ['pipe', 'ignore', 'ignore'],
    timeout: 30_000,
  });
  if (result.error || result.status !== 0)
    throw new Error(`Could not store the ${label} refresh token`);
}

export const savePinterestRefreshToken = (token: string, env: NodeJS.ProcessEnv) =>
  saveRefreshTokenSecret('PINTEREST_REFRESH_TOKEN', 'Pinterest', token, env);

export const saveTiktokRefreshToken = (token: string, env: NodeJS.ProcessEnv) =>
  saveRefreshTokenSecret('TIKTOK_REFRESH_TOKEN', 'TikTok', token, env);
