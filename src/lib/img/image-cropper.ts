import { extname, basename, dirname, join } from 'node:path';
import { CliError } from '../../core/errors.js';
import { output } from '../../core/output.js';
import type { ImageClient } from './image-client.js';

export interface CropOptions {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  output?: string;
}

interface ParsedCrop {
  topPx: number;
  bottomPx: number;
  leftPx: number;
  rightPx: number;
}

const AMOUNT_RE = /^(\d+)(px|%)?$/;

function parseAmount(raw: string, dimension: number, label: string): number {
  const match = AMOUNT_RE.exec(raw);
  if (!match) {
    throw new CliError(
      `Invalid ${label} value "${raw}". Use a number of pixels (e.g., 50 or 50px) or a percentage (e.g., 10%).`,
    );
  }

  const value = Number(match[1]);
  const unit = match[2];

  if (unit === '%') {
    return Math.round((value / 100) * dimension);
  }

  return value;
}

function defaultOutputPath(inputPath: string): string {
  const ext = extname(inputPath);
  const base = basename(inputPath, ext);
  const dir = dirname(inputPath);
  return join(dir, `${base}-cropped${ext}`);
}

export async function cropImage(
  client: ImageClient,
  inputPath: string,
  options: CropOptions,
): Promise<string> {
  const hasCrop = options.top != null || options.bottom != null || options.left != null || options.right != null;
  if (!hasCrop) {
    throw new CliError('Specify at least one side to crop (--top, --bottom, --left, --right).');
  }

  output.step('Reading image dimensions');
  const meta = await client.metadata(inputPath);
  output.success(`${meta.width}×${meta.height}`);

  const parsed: ParsedCrop = {
    topPx: options.top != null ? parseAmount(options.top, meta.height, 'top') : 0,
    bottomPx: options.bottom != null ? parseAmount(options.bottom, meta.height, 'bottom') : 0,
    leftPx: options.left != null ? parseAmount(options.left, meta.width, 'left') : 0,
    rightPx: options.right != null ? parseAmount(options.right, meta.width, 'right') : 0,
  };

  const resultWidth = meta.width - parsed.leftPx - parsed.rightPx;
  const resultHeight = meta.height - parsed.topPx - parsed.bottomPx;

  if (resultWidth <= 0) {
    throw new CliError(
      `Horizontal crop (${parsed.leftPx}px left + ${parsed.rightPx}px right = ${parsed.leftPx + parsed.rightPx}px) exceeds image width (${meta.width}px).`,
    );
  }

  if (resultHeight <= 0) {
    throw new CliError(
      `Vertical crop (${parsed.topPx}px top + ${parsed.bottomPx}px bottom = ${parsed.topPx + parsed.bottomPx}px) exceeds image height (${meta.height}px).`,
    );
  }

  const region = {
    left: parsed.leftPx,
    top: parsed.topPx,
    width: resultWidth,
    height: resultHeight,
  };

  const outputPath = options.output ?? defaultOutputPath(inputPath);

  output.step(`Cropping to ${resultWidth}×${resultHeight} → ${outputPath}`);
  await client.extract(inputPath, region, outputPath);
  output.success('Done');

  return outputPath;
}
