import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getLeaderboard, saveToLeaderboard, saveGameConfig, getGameConfig, clearGameConfig } from '../storage';
import type { LeaderboardEntry } from '../../types';

describe('storage - leaderboard idempotency', () => {
  let localStorageMock: Record<string, string>;

  beforeEach(() => {
    localStorageMock = {};
    
    Object.defineProperty(global, 'localStorage', {
      value: {
        getItem: vi.fn((key: string) => localStorageMock[key] || null),
        setItem: vi.fn((key: string, value: string) => {
          localStorageMock[key] = value;
        }),
        removeItem: vi.fn((key: string) => {
          delete localStorageMock[key];
        }),
        clear: vi.fn(() => {
          localStorageMock = {};
        }),
      },
      writable: true,
    });
  });

  describe('getLeaderboard', () => {
    it('should return empty array when no data in localStorage', () => {
      const result = getLeaderboard();
      expect(result).toEqual([]);
    });

    it('should return parsed data from localStorage', () => {
      const mockData: LeaderboardEntry[] = [
        { id: '1', playerName: 'Alice', score: 1000, time: 60, moves: 10, difficulty: 'hard', timestamp: 12345 },
      ];
      localStorageMock['puzzle_leaderboard'] = JSON.stringify(mockData);

      const result = getLeaderboard();
      expect(result).toEqual(mockData);
    });

    it('should return empty array on JSON parse error', () => {
      localStorageMock['puzzle_leaderboard'] = 'invalid json';

      const result = getLeaderboard();
      expect(result).toEqual([]);
    });
  });

  describe('saveToLeaderboard', () => {
    it('should save new entry to empty leaderboard', () => {
      const entry = {
        playerName: 'Alice',
        score: 1000,
        time: 60,
        moves: 10,
        difficulty: 'hard' as const,
      };

      const result = saveToLeaderboard(entry);

      expect(result.playerName).toBe('Alice');
      expect(result.score).toBe(1000);
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('timestamp');
      
      const savedData = JSON.parse(localStorageMock['puzzle_leaderboard']);
      expect(savedData).toHaveLength(1);
    });

    it('should sort leaderboard by score descending', () => {
      const entry1 = {
        playerName: 'Alice',
        score: 1000,
        time: 60,
        moves: 10,
        difficulty: 'hard' as const,
      };
      saveToLeaderboard(entry1);

      const entry2 = {
        playerName: 'Bob',
        score: 1500,
        time: 45,
        moves: 8,
        difficulty: 'hard' as const,
      };
      saveToLeaderboard(entry2);

      const savedData = JSON.parse(localStorageMock['puzzle_leaderboard']);
      expect(savedData[0].score).toBe(1500);
      expect(savedData[1].score).toBe(1000);
    });

    it('should keep only top 10 entries', () => {
      for (let i = 0; i < 12; i++) {
        saveToLeaderboard({
          playerName: `Player${i}`,
          score: 1000 + i * 100,
          time: 60 - i,
          moves: 20 - i,
          difficulty: 'hard',
        });
      }

      const savedData = JSON.parse(localStorageMock['puzzle_leaderboard']);
      expect(savedData).toHaveLength(10);
    });

    it('should generate unique id and timestamp for each entry', () => {
      vi.useFakeTimers();
      
      vi.setSystemTime(1000);
      const entry1 = saveToLeaderboard({
        playerName: 'Alice',
        score: 1000,
        time: 60,
        moves: 10,
        difficulty: 'hard',
      });

      vi.setSystemTime(2000);
      const entry2 = saveToLeaderboard({
        playerName: 'Bob',
        score: 1500,
        time: 45,
        moves: 8,
        difficulty: 'hard',
      });

      expect(entry1.id).not.toBe(entry2.id);
      expect(entry1.timestamp).toBe(1000);
      expect(entry2.timestamp).toBe(2000);
      
      vi.useRealTimers();
    });
  });

  describe('gameConfig', () => {
    it('should save and retrieve game config correctly', () => {
      const config = {
        image: 'test-image.jpg',
        difficulty: 'hard',
        gridSize: 4,
      };

      saveGameConfig(config);
      
      const retrieved = getGameConfig();
      expect(retrieved).toEqual(config);
    });

    it('should return null when no game config exists', () => {
      const result = getGameConfig();
      expect(result).toBeNull();
    });

    it('should clear game config correctly', () => {
      const config = {
        image: 'test-image.jpg',
        difficulty: 'hard',
        gridSize: 4,
      };
      saveGameConfig(config);
      
      clearGameConfig();
      
      expect(getGameConfig()).toBeNull();
    });

    it('should handle additional properties in game config', () => {
      const config = {
        image: 'test-image.jpg',
        difficulty: 'hard',
        gridSize: 4,
        score: 1000,
        time: 60,
        moves: 10,
      };

      saveGameConfig(config);
      
      const retrieved = getGameConfig();
      expect(retrieved).toHaveProperty('score', 1000);
      expect(retrieved).toHaveProperty('time', 60);
      expect(retrieved).toHaveProperty('moves', 10);
    });
  });
});
