import { LeaderboardEntry, CommunityPuzzle, GameMode, Difficulty } from '../types';

const LEADERBOARD_KEY = 'puzzle_leaderboard';
const GAME_CONFIG_KEY = 'puzzle_game_config';
const COMMUNITY_PUZZLES_KEY = 'puzzle_community';

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveToLeaderboard(entry: Omit<LeaderboardEntry, 'id' | 'timestamp'>): LeaderboardEntry {
  const leaderboard = getLeaderboard();
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: Date.now().toString(),
    timestamp: Date.now(),
  };
  leaderboard.push(newEntry);
  leaderboard.sort((a, b) => b.score - a.score);
  const top10 = leaderboard.slice(0, 10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top10));
  return newEntry;
}

export function getCommunityPuzzles(): CommunityPuzzle[] {
  try {
    const data = localStorage.getItem(COMMUNITY_PUZZLES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCommunityPuzzle(puzzle: Omit<CommunityPuzzle, 'id' | 'createdAt' | 'plays' | 'likes'>): CommunityPuzzle {
  const puzzles = getCommunityPuzzles();
  const newPuzzle: CommunityPuzzle = {
    ...puzzle,
    id: Date.now().toString(),
    createdAt: Date.now(),
    plays: 0,
    likes: 0,
  };
  puzzles.unshift(newPuzzle);
  localStorage.setItem(COMMUNITY_PUZZLES_KEY, JSON.stringify(puzzles));
  return newPuzzle;
}

export function incrementPuzzlePlays(id: string): void {
  const puzzles = getCommunityPuzzles();
  const updated = puzzles.map(p => 
    p.id === id ? { ...p, plays: p.plays + 1 } : p
  );
  localStorage.setItem(COMMUNITY_PUZZLES_KEY, JSON.stringify(updated));
}

export function likePuzzle(id: string): void {
  const puzzles = getCommunityPuzzles();
  const updated = puzzles.map(p => 
    p.id === id ? { ...p, likes: p.likes + 1 } : p
  );
  localStorage.setItem(COMMUNITY_PUZZLES_KEY, JSON.stringify(updated));
}

export function saveGameConfig(config: { 
  image: string; 
  difficulty: Difficulty; 
  gridSize: number; 
  score?: number; 
  time?: number; 
  moves?: number;
  mode?: GameMode;
  rotationMode?: string;
}): void {
  localStorage.setItem(GAME_CONFIG_KEY, JSON.stringify(config));
}

export function getGameConfig(): { 
  image: string; 
  difficulty: string; 
  gridSize: number; 
  score?: number; 
  time?: number; 
  moves?: number;
  mode?: string;
  rotationMode?: string;
} | null {
  try {
    const data = localStorage.getItem(GAME_CONFIG_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function clearGameConfig(): void {
  localStorage.removeItem(GAME_CONFIG_KEY);
}
