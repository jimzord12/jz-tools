import { describe, test, expect } from 'bun:test';
import { SystemGitClient } from '../src/lib/git/git-client.js';

describe('SystemGitClient', () => {
  test('runs a valid git command and returns output', () => {
    const client = new SystemGitClient();
    const result = client.run(['--version'], 'checking git version');
    expect(result).toMatch(/^git version \d+/);
  });

  test('throws CliError on non-zero exit', () => {
    const client = new SystemGitClient();
    expect(() => client.run(['nonexistent-git-command'], 'should fail')).toThrow();
  });
});
