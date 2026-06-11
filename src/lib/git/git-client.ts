import { spawnSync } from 'node:child_process';
import { CliError } from '../../core/errors.js';

export interface GitClient {
  run(args: string[], context: string): string;
}

export class SystemGitClient implements GitClient {
  run(args: string[], context: string): string {
    const result = spawnSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    if (result.error) {
      throw new CliError(`Failed during ${context}: ${result.error.message}`);
    }

    if (result.status !== 0) {
      const stderr = result.stderr?.trim();
      const stdout = result.stdout?.trim();
      throw new CliError(
        [
          `Failed during ${context}.`,
          stderr ? `Git error: ${stderr}` : undefined,
          stdout ? `Output: ${stdout}` : undefined,
        ]
          .filter(Boolean)
          .join('\n'),
      );
    }

    return result.stdout.trim();
  }
}
