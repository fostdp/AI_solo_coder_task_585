import { useState, useCallback, useEffect, useRef } from 'react';
import { PuzzlePiece, RotationMode, GameMode, PieceRotation } from '../types';
import { splitImage, shuffleArray, generateRotation } from '../utils/imageProcessor';
import { calculateScore } from '../utils/scoreCalculator';

interface UsePuzzleLogicOptions {
  imageUrl: string;
  gridSize: number;
  rotationMode?: RotationMode;
  gameMode?: GameMode;
}

export function usePuzzleLogic({ 
  imageUrl, 
  gridSize, 
  rotationMode = 'none',
  gameMode = 'single'
}: UsePuzzleLogicOptions) {
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [imageSize, setImageSize] = useState(480);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [playerScores, setPlayerScores] = useState([0, 0]);
  const [playerMoves, setPlayerMoves] = useState([0, 0]);
  
  const isSwappingRef = useRef(false);

  useEffect(() => {
    const initPuzzle = async () => {
      setIsLoading(true);
      try {
        const result = await splitImage(imageUrl, gridSize);
        setImageSize(result.originalSize);
        const initialPieces: PuzzlePiece[] = result.pieces.map((imageUrl, index) => ({
          id: index,
          currentPosition: index,
          imageUrl,
          isCorrect: true,
          rotation: 0 as PieceRotation,
        }));
        
        const shuffledPositions = shuffleArray([...Array(gridSize * gridSize).keys()]);
        const shuffledPieces = initialPieces.map((piece, index) => {
          const rotation = generateRotation(rotationMode);
          return {
            ...piece,
            currentPosition: shuffledPositions[index],
            rotation,
            isCorrect: shuffledPositions[index] === piece.id && rotation === 0,
          };
        });
        
        setPieces(shuffledPieces);
        setMoves(0);
        setIsComplete(false);
        setSelectedPiece(null);
        setCurrentPlayer(1);
        setPlayerScores([0, 0]);
        setPlayerMoves([0, 0]);
      } catch (error) {
        console.error('Failed to split image:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initPuzzle();
  }, [imageUrl, gridSize, rotationMode]);

  const swapPieces = useCallback((position1: number, position2: number) => {
    if (position1 === position2 || isSwappingRef.current) return;
    
    isSwappingRef.current = true;

    setPieces((prevPieces) => {
      const piece1 = prevPieces.find((p) => p.currentPosition === position1);
      const piece2 = prevPieces.find((p) => p.currentPosition === position2);

      if (!piece1 || !piece2) {
        isSwappingRef.current = false;
        return prevPieces;
      }

      const newPieces = prevPieces.map((piece) => {
        if (piece.id === piece1.id) {
          const isCorrect = position2 === piece.id && piece.rotation === 0;
          return { ...piece, currentPosition: position2, isCorrect };
        }
        if (piece.id === piece2.id) {
          const isCorrect = position1 === piece.id && piece.rotation === 0;
          return { ...piece, currentPosition: position1, isCorrect };
        }
        return piece;
      });

      return newPieces;
    });

    setMoves((prev) => prev + 1);
    
    if (gameMode === 'coop' || gameMode === 'battle') {
      setPlayerMoves((prev) => {
        const newMoves = [...prev];
        newMoves[currentPlayer - 1]++;
        return newMoves;
      });
    }
    
    setSelectedPiece(null);
    
    setTimeout(() => {
      isSwappingRef.current = false;
    }, 250);
  }, [gameMode, currentPlayer]);

  const rotatePiece = useCallback((position: number) => {
    if (isSwappingRef.current) return;

    setPieces((prevPieces) => {
      return prevPieces.map((piece) => {
        if (piece.currentPosition === position) {
          const newRotation = ((piece.rotation + 90) % 360) as PieceRotation;
          const isCorrect = piece.currentPosition === piece.id && newRotation === 0;
          return { ...piece, rotation: newRotation, isCorrect };
        }
        return piece;
      });
    });

    setMoves((prev) => prev + 1);
    
    if (gameMode === 'coop' || gameMode === 'battle') {
      setPlayerMoves((prev) => {
        const newMoves = [...prev];
        newMoves[currentPlayer - 1]++;
        return newMoves;
      });
    }
  }, [gameMode, currentPlayer]);

  const switchPlayer = useCallback(() => {
    if (gameMode === 'single') return;
    setCurrentPlayer((prev) => (prev === 1 ? 2 : 1));
  }, [gameMode]);

  useEffect(() => {
    if (pieces.length > 0 && pieces.every((piece) => piece.isCorrect)) {
      setIsComplete(true);
    }
  }, [pieces]);

  const score = calculateScore(0, moves, gridSize);

  const resetPuzzle = async () => {
    setIsLoading(true);
    isSwappingRef.current = false;
    try {
      const result = await splitImage(imageUrl, gridSize);
      const initialPieces: PuzzlePiece[] = result.pieces.map((imageUrl, index) => ({
        id: index,
        currentPosition: index,
        imageUrl,
        isCorrect: true,
        rotation: 0 as PieceRotation,
      }));
      
      const shuffledPositions = shuffleArray([...Array(gridSize * gridSize).keys()]);
      const shuffledPieces = initialPieces.map((piece, index) => {
        const rotation = generateRotation(rotationMode);
        return {
          ...piece,
          currentPosition: shuffledPositions[index],
          rotation,
          isCorrect: shuffledPositions[index] === piece.id && rotation === 0,
        };
      });
      
      setPieces(shuffledPieces);
      setMoves(0);
      setIsComplete(false);
      setSelectedPiece(null);
      setCurrentPlayer(1);
      setPlayerScores([0, 0]);
      setPlayerMoves([0, 0]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePieceClick = useCallback((position: number) => {
    if (isPreviewMode || isSwappingRef.current) return;
    
    if (rotationMode !== 'none' && selectedPiece === position) {
      rotatePiece(position);
      setSelectedPiece(null);
      return;
    }
    
    if (selectedPiece === null) {
      setSelectedPiece(position);
    } else {
      swapPieces(selectedPiece, position);
    }
  }, [isPreviewMode, selectedPiece, swapPieces, rotatePiece, rotationMode]);

  const correctPieces = pieces.filter(p => p.isCorrect).length;

  return {
    pieces,
    moves,
    isComplete,
    isPreviewMode,
    setIsPreviewMode,
    isLoading,
    score,
    resetPuzzle,
    swapPieces,
    selectedPiece,
    handlePieceClick,
    imageSize,
    rotatePiece,
    currentPlayer,
    switchPlayer,
    playerScores,
    playerMoves,
    correctPieces,
    totalPieces: pieces.length,
  };
}
