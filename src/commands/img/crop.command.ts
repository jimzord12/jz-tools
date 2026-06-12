import { existsSync } from 'node:fs';
import { Command } from 'commander';
import { z } from 'zod';
import { CliError } from '../../core/errors.js';
import { output } from '../../core/output.js';
import { SharpImageClient } from '../../lib/img/image-client.js';
import { cropImage } from '../../lib/img/image-cropper.js';

const amountSchema = z.string().regex(/^\d+(px|%)?$/, 'Use a number (50), pixels (50px), or percentage (10%)');
const filePathSchema = z.string().min(1).refine((p) => existsSync(p), { message: 'File does not exist' });

export function createCropCommand(): Command {
  const command = new Command('crop');

  command
    .description(`Crop an image by removing pixels from one or more sides.

Supports pixels (50 or 50px) and percentages (10%). Percentages are
relative to the image dimension (height for --top/--bottom, width for
--left/--right). At least one side must be specified.

The output file defaults to <name>-cropped.<ext> in the same directory.

Examples:
  jz-tools img crop photo.png --bottom 25%          Remove bottom 25%
  jz-tools img crop photo.png --top 50 --bottom 50  Remove 50px from top and bottom
  jz-tools img crop photo.png --left 10% --right 10% --output trimmed.png`)
    .argument('<image>', 'Path to the image file')
    .option('-t, --top <amount>', 'Amount to crop from the top')
    .option('-b, --bottom <amount>', 'Amount to crop from the bottom')
    .option('-l, --left <amount>', 'Amount to crop from the left')
    .option('-r, --right <amount>', 'Amount to crop from the right')
    .option('-o, --output <path>', 'Output file path (default: <name>-cropped.<ext>)')
    .action((image, opts) => {
      try {
        filePathSchema.parse(image);

        const cropOpts: { top?: string; bottom?: string; left?: string; right?: string } = {};
        for (const side of ['top', 'bottom', 'left', 'right'] as const) {
          if (opts[side] != null) {
            cropOpts[side] = amountSchema.parse(opts[side]);
          }
        }

        cropImage(new SharpImageClient(), image, cropOpts);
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

  return command;
}
