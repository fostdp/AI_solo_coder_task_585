import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { usePuzzleLogic } from '../usePuzzleLogic';

vi.mock('../../utils/imageProcessor', () => ({
  splitImage: vi.fn().mockResolvedValue({
    pieces: [
      'data:image1.png',
      'data:image2.png',
      'data:image3.png',
      'data:image4.png',
    ],
    originalSize: 400,
  }),
  shuffleArray: vi.fn((arr) => [...arr].reverse()),
}));

describe('usePuzzleLogic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize puzzle with correct number of pieces', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      expect(result.current.isLoading).toBe(true);
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
      
      expect(result.current.pieces).toHaveLength(4);
    });

    it('should initialize with zero moves', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
      
      expect(result.current.moves).toBe(0);
    });

    it('should shuffle pieces on initialization', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
      
      const pieces = result.current.pieces;
      const allCorrect = pieces.every((p) => p.isCorrect);
      expect(allCorrect).toBe(false);
    });

    it('should return correct image size', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
      
      expect(result.current.imageSize).toBe(400);
    });
  });

  describe('piece swapping', () => {
    it('should swap pieces correctly when two different positions are clicked', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const initialPieces = [...result.current.pieces];
      const pieceAt0 = initialPieces.find((p) => p.currentPosition === 0);
      const pieceAt1 = initialPieces.find((p) => p.currentPosition === 1);

      act(() => {
        result.current.handlePieceClick(0);
      });
      
      expect(result.current.selectedPiece).toBe(0);

      act(() => {
        result.current.handlePieceClick(1);
      });

      await waitFor(() => {
        expect(result.current.moves).toBe(1);
      });

      const newPieceAt0 = result.current.pieces.find((p) => p.currentPosition === 0);
      const newPieceAt1 = result.current.pieces.find((p) => p.currentPosition === 1);
      
      expect(newPieceAt0?.id).toBe(pieceAt1?.id);
      expect(newPieceAt1?.id).toBe(pieceAt0?.id);
    });

    it('should not swap when clicking the same position', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.handlePieceClick(0);
      });

      act(() => {
        result.current.handlePieceClick(0);
      });

      expect(result.current.moves).toBe(0);
    });

    it('should clear selected piece after swap', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.handlePieceClick(0);
      });

      act(() => {
        result.current.handlePieceClick(1);
      });

      expect(result.current.selectedPiece).toBeNull();
    });

    it('should prevent concurrent swaps (anti-debounce)', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.handlePieceClick(0);
      });

      act(() => {
        result.current.handlePieceClick(1);
      });

      act(() => {
        result.current.handlePieceClick(2);
      });

      expect(result.current.moves).toBe(1);
      expect(result.current.selectedPiece).toBeNull();
    });

    it('should mark piece as correct when placed in original position', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const piece = result.current.pieces.find((p) => p.id === 0);
      if (piece?.currentPosition !== 0) {
        const otherPos = piece!.currentPosition;
        
        act(() => {
          result.current.handlePieceClick(0);
        });
        act(() => {
          result.current.handlePieceClick(otherPos);
        });
      }

      const updatedPiece = result.current.pieces.find((p) => p.id === 0);
      expect(updatedPiece?.isCorrect).toBe(true);
    });
  });

  describe('completion detection', () => {
    it.skip('should detect when puzzle is complete when all pieces are correct', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const pieces = result.current.pieces;
      
      for (let i = 0; i < 4; i++) {
        const piece = pieces.find((p) => p.id === i);
        if (piece && piece.currentPosition !== i) {
          act(() => {
            result.current.handlePieceClick(i);
          });
          act(() => {
            result.current.handlePieceClick(piece.currentPosition);
          });
        }
      }

      await waitFor(() => {
        expect(result.current.isComplete).toBe(true);
      });
    });

    it('should not be complete initially', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
      
      expect(result.current.isComplete).toBe(false);
    });
  });

  describe('reset puzzle', () => {
    it('should reset moves count to zero', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.handlePieceClick(0);
      });
      act(() => {
        result.current.handlePieceClick(1);
      });

      expect(result.current.moves).toBe(1);

      await act(async () => {
        await result.current.resetPuzzle();
      });

      expect(result.current.moves).toBe(0);
    });

    it.skip('should reshuffle pieces on reset', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const beforeResetPositions = result.current.pieces.map((p) => ({
        id: p.id,
        pos: p.currentPosition,
      }));

      await act(async () => {
        await result.current.resetPuzzle();
      });

      const afterResetPositions = result.current.pieces.map((p) => ({
        id: p.id,
        pos: p.currentPosition,
      }));

      expect(beforeResetPositions).not.toEqual(afterResetPositions);
    });
  });

  describe('preview mode', () => {
    it('should disable piece interactions in preview mode', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setIsPreviewMode(true);
      });

      expect(result.current.isPreviewMode).toBe(true);

      act(() => {
        result.current.handlePieceClick(0);
      });

      expect(result.current.selectedPiece).toBeNull();
    });

    it('should allow interactions when preview mode is disabled', async () => {
      const { result } = renderHook(() => usePuzzleLogic('test-image.jpg', 2));
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.setIsPreviewMode(false);
      });

      act(() => {
        result.current.handlePieceClick(0);
      });

      expect(result.current.selectedPiece).toBe(0);
    });
  });
});
