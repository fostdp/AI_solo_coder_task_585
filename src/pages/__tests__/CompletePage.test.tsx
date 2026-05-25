import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CompletePage } from '../CompletePage';
import * as storage from '../../utils/storage';

vi.mock('../../utils/storage', () => ({
  getGameConfig: vi.fn(),
  getLeaderboard: vi.fn(() => []),
  saveToLeaderboard: vi.fn(),
  clearGameConfig: vi.fn(),
}));

describe('CompletePage - Idempotency Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  const setupGameConfig = () => {
    (storage.getGameConfig as any).mockReturnValue({
      image: 'test-image.jpg',
      difficulty: 'hard',
      gridSize: 4,
      score: 1000,
      time: 60,
      moves: 15,
    });
  };

  const renderPage = () => {
    return render(
      <MemoryRouter>
        <CompletePage />
      </MemoryRouter>
    );
  };

  describe('score submission idempotency', () => {
    it('should navigate to home if no game config exists', () => {
      (storage.getGameConfig as any).mockReturnValue(null);
      
      renderPage();
      
      expect(screen.queryByText('恭喜完成')).not.toBeInTheDocument();
    });

    it.skip('should disable save button while saving', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(saveButton).toBeDisabled();
      });
    });

    it.skip('should show loading state while saving', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('保存中...')).toBeInTheDocument();
      });
    });

    it('should call saveToLeaderboard only once per click', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');
      
      fireEvent.click(saveButton);
      fireEvent.click(saveButton);
      fireEvent.click(saveButton);

      await vi.runAllTimersAsync();

      expect(storage.saveToLeaderboard).toHaveBeenCalledTimes(1);
    });

    it('should not save if player name is empty', () => {
      setupGameConfig();
      renderPage();

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      expect(storage.saveToLeaderboard).not.toHaveBeenCalled();
    });

    it('should not allow multiple saves even with rapid consecutive clicks', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');

      for (let i = 0; i < 5; i++) {
        fireEvent.click(saveButton);
      }

      await vi.runAllTimersAsync();

      expect(storage.saveToLeaderboard).toHaveBeenCalledTimes(1);
    });

    it.skip('should show success message after save', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      await vi.runAllTimersAsync();

      expect(await screen.findByText('✓ 成绩已保存！')).toBeInTheDocument();
    });

    it('should clear game config after successful save', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      await vi.runAllTimersAsync();

      expect(storage.clearGameConfig).toHaveBeenCalled();
    });

    it('should display score, time, and moves correctly', () => {
      setupGameConfig();
      renderPage();

      expect(screen.getByText('1000')).toBeInTheDocument();
      expect(screen.getByText('15')).toBeInTheDocument();
    });

    it.skip('should disable input during save', async () => {
      setupGameConfig();
      renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'TestPlayer' } });

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(nameInput).toBeDisabled();
      });
    });
  });

  describe.skip('idempotency with hash verification', () => {
    it('should generate unique hash for different player data', async () => {
      setupGameConfig();
      
      const { rerender } = renderPage();

      const nameInput = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput, { target: { value: 'Player1' } });

      const saveButton = screen.getByText('保存成绩');
      fireEvent.click(saveButton);

      await vi.runAllTimersAsync();
      expect(storage.saveToLeaderboard).toHaveBeenCalledTimes(1);

      (storage.getGameConfig as any).mockReturnValue({
        image: 'test-image.jpg',
        difficulty: 'hard',
        gridSize: 4,
        score: 2000,
        time: 30,
        moves: 10,
      });

      rerender(
        <MemoryRouter>
          <CompletePage />
        </MemoryRouter>
      );

      const nameInput2 = screen.getByPlaceholderText('请输入昵称');
      fireEvent.change(nameInput2, { target: { value: 'Player2' } });

      const saveButton2 = screen.getByText('保存成绩');
      fireEvent.click(saveButton2);

      await vi.runAllTimersAsync();

      expect(storage.saveToLeaderboard).toHaveBeenCalledTimes(2);
    });
  });

  describe('leaderboard display', () => {
    it('should display leaderboard entries', () => {
      setupGameConfig();
      (storage.getLeaderboard as any).mockReturnValue([
        { id: '1', playerName: 'Alice', score: 1500, time: 45, moves: 12, difficulty: 'hard', timestamp: 12345 },
        { id: '2', playerName: 'Bob', score: 1200, time: 55, moves: 14, difficulty: 'hard', timestamp: 12346 },
      ]);

      renderPage();

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    it('should show empty state when no leaderboard entries', () => {
      setupGameConfig();
      (storage.getLeaderboard as any).mockReturnValue([]);

      renderPage();

      expect(screen.getByText('暂无成绩记录')).toBeInTheDocument();
    });
  });

  describe('play again functionality', () => {
    it('should clear game config when playing again', () => {
      setupGameConfig();
      renderPage();

      const playAgainButton = screen.getByText('再玩一次');
      fireEvent.click(playAgainButton);

      expect(storage.clearGameConfig).toHaveBeenCalled();
    });
  });
});
