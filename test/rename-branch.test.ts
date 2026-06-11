import { describe, test, expect, mock } from 'bun:test';
import type { GitClient } from '../src/lib/git/git-client.js';
import { renameGitBranch } from '../src/lib/git/rename-branch.js';
import { CliError } from '../src/core/errors.js';

class FakeGitClient implements GitClient {
  calls: Array<{ args: string[]; context: string }> = [];
  responses = new Map<string, string>();

  run(args: string[], context: string): string {
    this.calls.push({ args, context });
    return this.responses.get(args.join(' ')) ?? '';
  }
}

describe('renameGitBranch', () => {
  test('renames branch successfully', () => {
    const git = new FakeGitClient();
    git.responses.set('branch --list old-feature', '  old-feature');

    renameGitBranch(git, 'old-feature', 'new-feature');

    const commands = git.calls.map((c) => c.args.join(' '));
    expect(commands).toContain('checkout old-feature');
    expect(commands).toContain('branch -m new-feature');
    expect(commands).toContain('push origin -u new-feature');
    expect(commands).toContain('push origin --delete old-feature');
  });

  test('throws if old branch does not exist', () => {
    const git = new FakeGitClient();
    expect(() => renameGitBranch(git, 'missing', 'new')).toThrow(
      /does not exist locally/,
    );
  });

  test('throws if new branch already exists', () => {
    const git = new FakeGitClient();
    git.responses.set('branch --list existing', '  existing');
    git.responses.set('branch --list new-name', '  new-name');
    expect(() => renameGitBranch(git, 'existing', 'new-name')).toThrow(
      /already exists locally/,
    );
  });

  test('throws if renaming the default branch', () => {
    const git = new FakeGitClient();
    git.responses.set('branch --list main', '  main');
    git.responses.set(
      'symbolic-ref refs/remotes/origin/HEAD',
      'refs/remotes/origin/main',
    );
    expect(() => renameGitBranch(git, 'main', 'renamed')).toThrow(
      /default branch/,
    );
  });
});
