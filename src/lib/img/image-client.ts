import sharp from 'sharp';
import { CliError } from '../../core/errors.js';

export interface ImageMetadata {
  width: number;
  height: number;
}

export interface CropRegion {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ImageClient {
  metadata(inputPath: string): Promise<ImageMetadata>;
  extract(inputPath: string, region: CropRegion, outputPath: string): Promise<void>;
}

export class SharpImageClient implements ImageClient {
  async metadata(inputPath: string): Promise<ImageMetadata> {
    const meta = await sharp(inputPath).metadata();
    const width = meta.width;
    const height = meta.height;

    if (width == null || height == null) {
      throw new CliError(`Cannot read dimensions from "${inputPath}".`);
    }

    return { width, height };
  }

  async extract(inputPath: string, region: CropRegion, outputPath: string): Promise<void> {
    await sharp(inputPath)
      .extract({
        left: region.left,
        top: region.top,
        width: region.width,
        height: region.height,
      })
      .toFile(outputPath);
  }
}
