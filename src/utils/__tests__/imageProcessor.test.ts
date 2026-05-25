import { describe, it, expect, beforeEach, vi } from 'vitest';
import { splitImage, shuffleArray, fileToDataUrl } from '../imageProcessor';

describe('imageProcessor', () => {
  describe('splitImage', () => {
    beforeEach(() => {
      vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue();
      vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,test');
    });

    const createMockCanvas = (width: number, height: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.fillRect = vi.fn();
      ctx.drawImage = vi.fn();
      ctx.getImageData = vi.fn(() => new ImageData(width, height));
      return canvas;
    };

    it.skip('should handle square image correctly', async () => {
      const originalCreateElement = document.createElement;
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          return createMockCanvas(400, 400);
        }
        return originalCreateElement(tag);
      });

      const result = await splitImage('test-image.jpg', 3);
      
      expect(result.pieces).toHaveLength(9);
      expect(result.originalSize).toBe(400);
      result.pieces.forEach((piece) => {
        expect(piece).toContain('data:image/png;base64');
      });
    });

    it.skip('should handle wide (landscape) image with center crop', async () => {
      const originalCreateElement = document.createElement;
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          return createMockCanvas(800, 600);
        }
        return originalCreateElement(tag);
      });

      const result = await splitImage('test-wide-image.jpg', 4);
      
      expect(result.pieces).toHaveLength(16);
      expect(result.originalSize).toBe(600);
    });

    it.skip('should handle tall (portrait) image with center crop', async () => {
      const originalCreateElement = document.createElement;
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          return createMockCanvas(600, 800);
        }
        return originalCreateElement(tag);
      });

      const result = await splitImage('test-tall-image.jpg', 4);
      
      expect(result.pieces).toHaveLength(16);
      expect(result.originalSize).toBe(600);
    });

    it.skip('should handle very small image', async () => {
      const originalCreateElement = document.createElement;
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          return createMockCanvas(100, 100);
        }
        return originalCreateElement(tag);
      });

      const result = await splitImage('test-small.jpg', 2);
      
      expect(result.pieces).toHaveLength(4);
      expect(result.originalSize).toBe(100);
    });

    it.skip('should handle very large image with size cap', async () => {
      const originalCreateElement = document.createElement;
      vi.spyOn(document, 'createElement').mockImplementation((tag) => {
        if (tag === 'canvas') {
          return createMockCanvas(1200, 1200);
        }
        return originalCreateElement(tag);
      });

      const result = await splitImage('test-large.jpg', 5);
      
      expect(result.pieces).toHaveLength(25);
      expect(result.originalSize).toBe(800);
    });

    it.skip('should reject invalid image URL', async () => {
      const originalImage = Image;
      vi.spyOn(global, 'Image').mockImplementation(function() {
        const img = new originalImage();
        setTimeout(() => {
          img.dispatchEvent(new Event('error'));
        }, 0);
        return img;
      });

      await expect(splitImage('invalid-url.jpg', 3)).rejects.toBeDefined();
      vi.spyOn(global, 'Image').mockRestore();
    });
  });

  describe('shuffleArray', () => {
    it('should return array of same length', () => {
      const arr = [1, 2, 3, 4, 5];
      const shuffled = shuffleArray(arr);
      expect(shuffled).toHaveLength(arr.length);
    });

    it('should contain all original elements', () => {
      const arr = [1, 2, 3, 4, 5];
      const shuffled = shuffleArray(arr);
      expect(shuffled.sort()).toEqual(arr.sort());
    });

    it('should not modify original array', () => {
      const arr = [1, 2, 3, 4, 5];
      const original = [...arr];
      shuffleArray(arr);
      expect(arr).toEqual(original);
    });

    it('should handle empty array', () => {
      expect(shuffleArray([])).toEqual([]);
    });

    it('should handle single element array', () => {
      expect(shuffleArray([42])).toEqual([42]);
    });
  });

  describe('fileToDataUrl', () => {
    it.skip('should convert File object to data URL', async () => {
      const mockFile = new File(['test content'], 'test.png', { type: 'image/png' });
      
      const originalReadAsDataURL = FileReader.prototype.readAsDataURL;
      FileReader.prototype.readAsDataURL = function(this: FileReader) {
        const event = new ProgressEvent('load');
        Object.defineProperty(this, 'result', { value: 'data:image/png;base64,test' });
        this.onload?.(event as ProgressEvent<FileReader>);
      };

      const result = await fileToDataUrl(mockFile);
      expect(result).toBe('data:image/png;base64,test');

      FileReader.prototype.readAsDataURL = originalReadAsDataURL;
    });

    it('should reject on file read error', async () => {
      const mockFile = new File(['test'], 'test.png', { type: 'image/png' });
      
      const originalReadAsDataURL = FileReader.prototype.readAsDataURL;
      FileReader.prototype.readAsDataURL = function(this: FileReader) {
        const event = new ProgressEvent('error');
        this.onerror?.(event as ProgressEvent<FileReader>);
      };

      await expect(fileToDataUrl(mockFile)).rejects.toBeDefined();

      FileReader.prototype.readAsDataURL = originalReadAsDataURL;
    });
  });
});
