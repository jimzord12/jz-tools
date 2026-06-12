import { Command } from 'commander';
import { createCropCommand } from './crop.command.js';

export function createImgCommand(): Command {
  const img = new Command('img').description('Image utilities');
  img.addCommand(createCropCommand());
  return img;
}
