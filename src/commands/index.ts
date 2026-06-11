import type { Command } from 'commander';
import { createRenameBranchCommand } from './git/rename-branch.command.js';

export function registerCommands(program: Command): void {
  program.addCommand(createRenameBranchCommand());
}
