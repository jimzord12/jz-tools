#!/usr/bin/env node

import { Command } from 'commander';
import { registerCommands } from './commands/index.js';
import { DOCS } from './docs.js';

const program = new Command();

program
  .name('jz-tools')
  .description('Personal CLI tools for local development workflows')
  .version('0.2.0');

program
  .command('docs')
  .description('Print full reference documentation (AI-friendly)')
  .action(() => {
    console.log(DOCS);
  });

registerCommands(program);

await program.parseAsync(process.argv);
