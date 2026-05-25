export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master' | 'legend';

export type GameMode = 'single' | 'coop' | 'battle';
export type RotationMode = 'none' | '90' | '180' | 'random';
export type PieceRotation = 0 | 90 | 180 | 270;

export interface GameConfig {
  image: string;
  difficulty: Difficulty;
  gridSize: number;
  mode: GameMode;
  rotationMode: RotationMode;
  timeLimit?: number;
}

export interface PuzzlePiece {
  id: number;
  currentPosition: number;
  imageUrl: string;
  isCorrect: boolean;
  rotation: PieceRotation;
}

export interface GameState {
  pieces: PuzzlePiece[];
  moves: number;
  timeElapsed: number;
  score: number;
  isComplete: boolean;
  isPreviewMode: boolean;
  currentPlayer: number;
  playerScores: number[];
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  time: number;
  moves: number;
  difficulty: Difficulty;
  timestamp: number;
  mode?: GameMode;
}

export interface CommunityPuzzle {
  id: string;
  name: string;
  author: string;
  imageUrl: string;
  difficulty: Difficulty;
  plays: number;
  likes: number;
  createdAt: number;
  description?: string;
}

export interface BattleResult {
  winner: number;
  player1Score: number;
  player2Score: number;
  player1Time: number;
  player2Time: number;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, { gridSize: number; label: string; timeLimit?: number }> = {
  easy: { gridSize: 3, label: '简单 3×3', timeLimit: 180 },
  medium: { gridSize: 4, label: '中等 4×4', timeLimit: 300 },
  hard: { gridSize: 5, label: '困难 5×5', timeLimit: 480 },
  expert: { gridSize: 6, label: '专家 6×6', timeLimit: 600 },
  master: { gridSize: 8, label: '大师 8×8', timeLimit: 900 },
  legend: { gridSize: 10, label: '传说 10×10', timeLimit: 1200 },
};

export const ROTATION_MODE_CONFIG: Record<RotationMode, { label: string; description: string }> = {
  none: { label: '无旋转', description: '标准拼图模式' },
  '90': { label: '90°旋转', description: '碎片随机旋转90度' },
  '180': { label: '180°旋转', description: '碎片随机旋转180度' },
  random: { label: '随机旋转', description: '碎片随机旋转0-270度' },
};

export const SYSTEM_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=400&h=400', name: '山峰日出' },
  { url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=400&h=400', name: '森林晨雾' },
  { url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=400&h=400', name: '草地风光' },
  { url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=400&h=400', name: '山间云海' },
  { url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400&h=400', name: '阳光森林' },
  { url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=400&h=400', name: '海洋波涛' },
  { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=400&h=400', name: '雪山远眺' },
  { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400&h=400', name: '海滩椰影' },
];
