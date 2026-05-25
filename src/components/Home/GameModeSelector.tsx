import { User, Users, Swords } from 'lucide-react';
import { GameMode } from '../../types';

interface GameModeSelectorProps {
  selectedMode: GameMode;
  onSelect: (mode: GameMode) => void;
}

const modes: { key: GameMode; label: string; description: string; icon: React.ReactNode }[] = [
  { key: 'single', label: '单人模式', description: '独自挑战拼图', icon: <User className="w-6 h-6" /> },
  { key: 'coop', label: '双人协作', description: '轮流合作完成', icon: <Users className="w-6 h-6" /> },
  { key: 'battle', label: '限时对战', description: '竞速对决模式', icon: <Swords className="w-6 h-6" /> },
];

export function GameModeSelector({ selectedMode, onSelect }: GameModeSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-800">选择游戏模式</h3>
      <div className="grid grid-cols-3 gap-3">
        {modes.map((mode) => (
          <button
            key={mode.key}
            onClick={() => onSelect(mode.key)}
            className={`p-4 rounded-xl transition-all duration-200 ${
              selectedMode === mode.key
                ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg scale-105'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              {mode.icon}
              <div className="font-bold text-sm">{mode.label}</div>
              <div className="text-xs opacity-75">{mode.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
