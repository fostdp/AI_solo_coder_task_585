import { PuzzlePiece } from './PuzzlePiece';
import { PuzzlePiece as PuzzlePieceType } from '../../types';

interface PuzzleGridProps {
  pieces: PuzzlePieceType[];
  gridSize: number;
  selectedPiece: number | null;
  onPieceClick: (position: number) => void;
  isPreviewMode: boolean;
  containerSize?: number;
}

export function PuzzleGrid({ pieces, gridSize, selectedPiece, onPieceClick, isPreviewMode, containerSize }: PuzzleGridProps) {
  const actualSize = containerSize || Math.min(480, window.innerWidth - 32);
  const pieceSize = actualSize / gridSize;

  const sortedPieces = [...pieces].sort((a, b) => a.currentPosition - b.currentPosition);

  return (
    <div
      className={`grid gap-1 p-3 bg-slate-200 rounded-2xl shadow-inner mx-auto ${
        isPreviewMode ? 'opacity-50 pointer-events-none' : ''
      }`}
      style={{
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        width: actualSize,
        height: actualSize,
      }}
    >
      {sortedPieces.map((piece) => (
        <PuzzlePiece
          key={piece.id}
          imageUrl={piece.imageUrl}
          isSelected={selectedPiece === piece.currentPosition}
          isCorrect={piece.isCorrect}
          onClick={() => onPieceClick(piece.currentPosition)}
          size={pieceSize}
          rotation={piece.rotation}
        />
      ))}
    </div>
  );
}
