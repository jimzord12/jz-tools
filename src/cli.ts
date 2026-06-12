#!/usr/bin/env node

import { Command } from 'commander';
import { registerCommands } from './commands/index.js';

const program = new Command();

program
  .name('jz-tools')
  .description('Reusable CLI tools for local development workflows')
  .version('0.1.0');

registerCommands(program);

await program.parseAsync(process.argv);
