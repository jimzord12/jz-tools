import type { GitClient } from './git-client.js';

export function localBranchExists(git: GitClient, branchName: string): boolean {
  const result = git.run(['branch', '--list', branchName], `checking if ${branchName} exists locally`);
  return result.length > 0;
}

export function isDefaultBranch(git: GitClient, branchName: string, remote = 'origin'): boolean {
  try {
    const headRef = git.run(
      ['symbolic-ref', `refs/remotes/${remote}/HEAD`],
      'checking remote default branch',
    );

    return headRef.endsWith(`/${branchName}`);
  } catch {
    return branchName === 'main' || branchName === 'master';
  }
}
