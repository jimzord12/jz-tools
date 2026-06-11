import { CliError } from '../../core/errors.js';
import { output } from '../../core/output.js';
import { isDefaultBranch, localBranchExists } from './git-branch.js';
import type { GitClient } from './git-client.js';

export interface RenameBranchOptions {
  remote?: string;
  baseBranch?: string;
  dryRun?: boolean;
}

function runIfNeeded(git: GitClient, dryRun: boolean, args: string[], context: string): string {
  if (dryRun) {
    output.info(`[dry-run] git ${args.join(' ')}`);
    return '';
  }

  return git.run(args, context);
}

export function renameGitBranch(
  git: GitClient,
  oldBranch: string,
  newBranch: string,
  options: RenameBranchOptions = {},
): void {
  const remote = options.remote ?? 'origin';
  const baseBranch = options.baseBranch ?? 'main';
  const dryRun = options.dryRun ?? false;

  output.info(`Starting branch rename: ${oldBranch} -> ${newBranch}`);

  output.step(`Validating old branch "${oldBranch}" exists locally`);
  if (!localBranchExists(git, oldBranch)) {
    throw new CliError(`Branch "${oldBranch}" does not exist locally.`);
  }
  output.success(`Confirmed: ${oldBranch} exists`);

  output.step(`Validating new branch "${newBranch}" does not exist locally`);
  if (localBranchExists(git, newBranch)) {
    throw new CliError(`Branch "${newBranch}" already exists locally.`);
  }
  output.success(`Confirmed: ${newBranch} does not exist`);

  output.step(`Validating "${oldBranch}" is not the default branch`);
  if (isDefaultBranch(git, oldBranch, remote)) {
    throw new CliError(
      `"${oldBranch}" appears to be the default branch. Change the default branch on the remote host before renaming it.`,
    );
  }
  output.success(`Confirmed: ${oldBranch} is safe to rename`);

  output.step(`Checking out ${oldBranch}`);
  runIfNeeded(git, dryRun, ['checkout', oldBranch], `checking out ${oldBranch}`);
  output.success(`Checked out ${oldBranch}`);

  output.step(`Renaming local branch to ${newBranch}`);
  runIfNeeded(git, dryRun, ['branch', '-m', newBranch], 'renaming local branch');
  output.success(`Local branch renamed to ${newBranch}`);

  output.step(`Pushing ${newBranch} to ${remote} and setting upstream`);
  runIfNeeded(git, dryRun, ['push', remote, '-u', newBranch], 'pushing new branch to remote');
  output.success(`Pushed ${newBranch} and set upstream`);

  output.step(`Deleting ${oldBranch} from ${remote}`);
  try {
    runIfNeeded(git, dryRun, ['push', remote, '--delete', oldBranch], 'deleting old remote branch');
    output.success(`Deleted remote branch ${oldBranch}`);
  } catch (error) {
    output.warn(
      `Could not delete remote branch ${oldBranch}. It may not exist remotely or the remote may be unavailable.`,
    );

    if (!dryRun && error instanceof CliError) {
      output.warn(error.message);
    }
  }

  output.success(`Success: ${oldBranch} was renamed to ${newBranch}`);
  output.info('Team update steps:');
  console.log(`  git checkout ${baseBranch}`);
  console.log(`  git branch -D ${oldBranch}`);
  console.log(`  git fetch ${remote}`);
  console.log(`  git checkout ${newBranch}`);
}
