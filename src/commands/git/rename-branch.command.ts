import { Command } from 'commander';
import { z } from 'zod';
import { output } from '../../core/output.js';
import { CliError } from '../../core/errors.js';
import { SystemGitClient } from '../../lib/git/git-client.js';
import { renameGitBranch } from '../../lib/git/rename-branch.js';

const branchSchema = z
  .string()
  .min(1)
  .regex(/^[^\s~^:?*\\]+$/, 'Branch name contains unsupported characters');

export function createRenameBranchCommand(): Command {
  const command = new Command('rename-branch');

  command
    .description(`Safely rename a Git branch locally and on the remote.

Performs the full rename sequence: validates the old branch exists
and is not the default branch, renames locally, pushes the new name
to the remote, and deletes the old remote branch. Prints team-update
instructions on success.

Examples:
  jz-tools git rename-branch old-feature new-feature
  jz-tools git rename-branch old-feature new-feature --remote upstream
  jz-tools git rename-branch old-feature new-feature --base develop
  jz-tools git rename-branch old-feature new-feature --dry-run`)
    .argument('<oldBranch>', 'The existing local branch name')
    .argument('<newBranch>', 'The new branch name')
    .option('-r, --remote <remote>', 'Remote name', 'origin')
    .option('-b, --base <branch>', 'Base branch for team-update instructions', 'main')
    .option('--dry-run', 'Print git commands without executing them', false)
    .action((oldBranch, newBranch, options) => {
      try {
        const parsedOldBranch = branchSchema.parse(oldBranch);
        const parsedNewBranch = branchSchema.parse(newBranch);

        renameGitBranch(new SystemGitClient(), parsedOldBranch, parsedNewBranch, {
          remote: options.remote,
          baseBranch: options.base,
          dryRun: options.dryRun,
        });
      } catch (error) {
        if (error instanceof CliError) {
          output.error(error.message);
          process.exitCode = error.exitCode;
          return;
        }

        if (error instanceof Error) {
          output.error(error.message);
          process.exitCode = 1;
          return;
        }

        output.error('Unexpected error');
        process.exitCode = 1;
      }
    });

  const git = new Command('git').description('Git utilities (rename-branch, etc.)');
  git.addCommand(command);

  return git;
}
