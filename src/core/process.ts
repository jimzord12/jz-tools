import { CliError } from './errors.js';

export interface ProcessResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export function runProcess(
  command: string,
  args: string[],
  options?: { cwd?: string },
): ProcessResult {
  const proc = Bun.spawnSync([command, ...args], {
    ...(options?.cwd ? { cwd: options.cwd } : {}),
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  return {
    stdout: proc.stdout?.toString() ?? '',
    stderr: proc.stderr?.toString() ?? '',
    exitCode: proc.exitCode ?? 1,
  };
}
