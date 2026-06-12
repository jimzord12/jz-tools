import { describe, test, expect } from 'bun:test';

describe('CLI smoke', () => {
  test('--version flag returns version', () => {
    const proc = Bun.spawnSync(['bun', 'run', 'src/cli.ts', '--version'], {
      cwd: import.meta.dir + '/..',
    });
    expect(proc.stdout?.toString().trim()).toBe('0.3.0');
  });

  test('--help flag returns help text', () => {
    const proc = Bun.spawnSync(['bun', 'run', 'src/cli.ts', '--help'], {
      cwd: import.meta.dir + '/..',
    });
    expect(proc.stdout?.toString()).toContain('Personal CLI tools');
    expect(proc.exitCode).toBe(0);
  });

  test('git rename-branch --help shows command help', () => {
    const proc = Bun.spawnSync(
      ['bun', 'run', 'src/cli.ts', 'git', 'rename-branch', '--help'],
      {
        cwd: import.meta.dir + '/..',
      },
    );
    expect(proc.stdout?.toString()).toContain('rename');
    expect(proc.exitCode).toBe(0);
  });
});
