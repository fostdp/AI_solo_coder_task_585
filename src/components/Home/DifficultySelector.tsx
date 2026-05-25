import { Difficulty, DIFFICULTY_CONFIG } from '../../types';

interface DifficultySelectorProps {
  selectedDifficulty: Difficulty;
  onSelect: (difficulty: Difficulty) => void;
}

const difficultyColors: Record<Difficulty, { active: string; inactive: string }> = {
  easy: { active: 'bg-green-500', inactive: 'hover:bg-green-100' },
  medium: { active: 'bg-yellow-500', inactive: 'hover:bg-yellow-100' },
  hard: { active: 'bg-orange-500', inactive: 'hover:bg-orange-100' },
  expert: { active: 'bg-red-500', inactive: 'hover:bg-red-100' },
  master: { active: 'bg-purple-500', inactive: 'hover:bg-purple-100' },
  legend: { active: 'bg-gradient-to-br from-pink-500 to-purple-600', inactive: 'hover:bg-pink-100' },
};

export function DifficultySelector({ selectedDifficulty, onSelect }: DifficultySelectorProps) {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert', 'master', 'legend'];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-800">选择难度</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {difficulties.map((difficulty) => {
          const config = DIFFICULTY_CONFIG[difficulty];
          const colors = difficultyColors[difficulty];
          const isSelected = selectedDifficulty === difficulty;

          return (
            <button
              key={difficulty}
              onClick={() => onSelect(difficulty)}
              className={`p-4 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${
                isSelected
                  ? `${colors.active} text-white shadow-lg scale-105`
                  : `bg-white text-slate-700 border-2 border-slate-200 ${colors.inactive}`
              }`}
            >
              <div className="text-lg font-bold">{config.label}</div>
              <div className="text-sm opacity-80 mt-1">
                {config.gridSize}×{config.gridSize} 格
              </div>
              {config.timeLimit && (
                <div className="text-xs opacity-70 mt-1">
                  限时 {Math.floor(config.timeLimit / 60)} 分钟
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
