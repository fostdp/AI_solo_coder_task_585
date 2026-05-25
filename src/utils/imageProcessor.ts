import type { PieceRotation, RotationMode } from '../types';

export async function splitImage(imageUrl: string, gridSize: number): Promise<{ pieces: string[]; originalSize: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = Math.min(img.width, img.height, 800);
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d')!;
      
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 0, 0, size, size);
      
      const pieceSize = size / gridSize;
      const pieces: string[] = [];
      
      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          const pieceCanvas = document.createElement('canvas');
          pieceCanvas.width = pieceSize;
          pieceCanvas.height = pieceSize;
          const pieceCtx = pieceCanvas.getContext('2d')!;
          pieceCtx.imageSmoothingEnabled = true;
          pieceCtx.imageSmoothingQuality = 'high';
          pieceCtx.drawImage(
            canvas,
            col * pieceSize, row * pieceSize,
            pieceSize, pieceSize,
            0, 0, pieceSize, pieceSize
          );
          pieces.push(pieceCanvas.toDataURL());
        }
      }
      resolve({ pieces, originalSize: size });
    };
    img.onerror = reject;
    img.src = imageUrl;
  });
}

export function generateRotation(rotationMode: RotationMode): PieceRotation {
  switch (rotationMode) {
    case 'none':
      return 0;
    case '90':
      return Math.random() > 0.5 ? 90 : 0;
    case '180':
      return Math.random() > 0.5 ? 180 : 0;
    case 'random':
      const rotations: PieceRotation[] = [0, 90, 180, 270];
      return rotations[Math.floor(Math.random() * rotations.length)];
    default:
      return 0;
  }
}

export function rotatePiece(imageUrl: string, rotation: PieceRotation): Promise<string> {
  return new Promise((resolve) => {
    if (rotation === 0) {
      resolve(imageUrl);
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      if (rotation === 90 || rotation === 270) {
        canvas.width = img.height;
        canvas.height = img.width;
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
      }
      
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      
      resolve(canvas.toDataURL());
    };
    img.src = imageUrl;
  });
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function compressImage(dataUrl: string, maxSize: number = 400): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = dataUrl;
  });
}
