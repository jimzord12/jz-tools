import type { Command } from 'commander';
import { createImgCommand } from './img/index.js';
import { createRenameBranchCommand } from './git/rename-branch.command.js';

export function registerCommands(program: Command): void {
  program.addCommand(createImgCommand());
  program.addCommand(createRenameBranchCommand());
}
