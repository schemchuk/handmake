import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// T87: every reel unit caps RAM and swap, and a stop never leaves ffmpeg behind.
const dir = new URL('../systemd/', import.meta.url);
const services = readdirSync(dir).filter((name) => name.endsWith('.service'));

function settings(name: string) {
  const values = new Map<string, string>();
  for (const line of readFileSync(new URL(name, dir), 'utf8').split('\n')) {
    const match = /^([A-Za-z]+)=(.*)$/.exec(line.trim());
    if (match) values.set(match[1]!, match[2]!);
  }
  return values;
}

describe('reel systemd units', () => {
  it('finds the units', () => {
    expect(services.sort()).toEqual([
      'handmake-reel-cleanup.service',
      'handmake-reel-watch.service',
    ]);
  });

  it.each(services)('%s caps memory and swap and kills its whole group', (name) => {
    const unit = settings(name);
    expect(unit.get('MemoryMax')).toMatch(/^\d+[KMG]$/);
    expect(unit.get('MemorySwapMax')).toMatch(/^\d+[KMG]$/);
    expect(['control-group', 'mixed']).toContain(unit.get('KillMode') ?? 'control-group');
    expect(unit.get('ExecStart')).not.toMatch(/&\s*$|\bnohup\b|\bsetsid\b/);
  });

  it('keeps the watcher alive when a render hits the cap, and bounds its stop', () => {
    const unit = settings('handmake-reel-watch.service');
    expect(unit.get('OOMPolicy')).toBe('continue');
    expect(unit.get('TimeoutStopSec')).not.toBe('infinity');
  });

  it('bounds a cleanup run below the timer period', () => {
    expect(settings('handmake-reel-cleanup.service').get('TimeoutStartSec')).toBe('4min');
  });
});
