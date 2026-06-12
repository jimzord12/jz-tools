import { describe, test, expect } from 'bun:test';
import type { ImageClient, CropRegion } from '../src/lib/img/image-client.js';
import { cropImage } from '../src/lib/img/image-cropper.js';
import { CliError } from '../src/core/errors.js';

class FakeImageClient implements ImageClient {
  meta = { width: 1000, height: 800 };
  extracted: { inputPath: string; region: CropRegion; outputPath: string } | null = null;

  async metadata() {
    return this.meta;
  }

  async extract(inputPath: string, region: CropRegion, outputPath: string) {
    this.extracted = { inputPath, region, outputPath };
  }
}

describe('cropImage', () => {
  test('crops from top with pixel value', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'test.png', { top: '50' });

    expect(client.extracted?.region).toEqual({
      left: 0,
      top: 50,
      width: 1000,
      height: 750,
    });
  });

  test('crops from top with px suffix', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'test.png', { top: '100px' });

    expect(client.extracted?.region).toEqual({
      left: 0,
      top: 100,
      width: 1000,
      height: 700,
    });
  });

  test('crops from bottom with percentage', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'test.png', { bottom: '25%' });

    expect(client.extracted?.region).toEqual({
      left: 0,
      top: 0,
      width: 1000,
      height: 600,
    });
  });

  test('crops from left and right', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'test.png', { left: '100', right: '200' });

    expect(client.extracted?.region).toEqual({
      left: 100,
      top: 0,
      width: 700,
      height: 800,
    });
  });

  test('crops from all sides', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'test.png', {
      top: '10%',
      bottom: '50px',
      left: '25',
      right: '5%',
    });

    // top: 10% of 800 = 80, bottom: 50, left: 25, right: 5% of 1000 = 50
    expect(client.extracted?.region).toEqual({
      left: 25,
      top: 80,
      width: 925,
      height: 670,
    });
  });

  test('uses default output path when not specified', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'photos/test.png', { top: '10' });

    expect(client.extracted?.outputPath).toContain('test-cropped.png');
  });

  test('uses custom output path', async () => {
    const client = new FakeImageClient();
    await cropImage(client, 'test.png', { top: '10', output: 'out.jpg' });

    expect(client.extracted?.outputPath).toBe('out.jpg');
  });

  test('throws when no crop side is specified', async () => {
    const client = new FakeImageClient();
    expect(() => cropImage(client, 'test.png', {})).toThrow(/at least one side/);
  });

  test('throws when horizontal crop exceeds width', async () => {
    const client = new FakeImageClient();
    expect(() => cropImage(client, 'test.png', { left: '600', right: '500' })).toThrow(
      /exceeds image width/,
    );
  });

  test('throws when vertical crop exceeds height', async () => {
    const client = new FakeImageClient();
    expect(() => cropImage(client, 'test.png', { top: '90%', bottom: '100' })).toThrow(
      /exceeds image height/,
    );
  });

  test('throws on invalid amount format', async () => {
    const client = new FakeImageClient();
    expect(() => cropImage(client, 'test.png', { top: 'abc' })).toThrow(/Invalid top/);
  });
});
