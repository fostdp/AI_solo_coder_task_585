import { Trophy, Medal } from 'lucide-react';
import { LeaderboardEntry } from '../../types';
import { formatTime } from '../../utils/scoreCalculator';
import { DIFFICULTY_CONFIG } from '../../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

const rankStyles = [
  { bg: 'bg-yellow-100', border: 'border-yellow-400', icon: <Trophy className="w-6 h-6 text-yellow-500" /> },
  { bg: 'bg-slate-100', border: 'border-slate-400', icon: <Medal className="w-6 h-6 text-slate-400" /> },
  { bg: 'bg-orange-100', border: 'border-orange-400', icon: <Medal className="w-6 h-6 text-orange-600" /> },
];

export function Leaderboard({ entries }: LeaderboardProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <Trophy className="w-16 h-16 mx-auto mb-4 text-slate-300" />
        <p>暂无成绩记录</p>
        <p className="text-sm">成为第一个上榜的玩家吧！</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.slice(0, 10).map((entry, index) => {
        const style = rankStyles[index] || { bg: 'bg-white', border: 'border-slate-200', icon: <span className="w-6 h-6 flex items-center justify-center font-bold text-slate-600">{index + 1}</span> };
        const difficultyLabel = DIFFICULTY_CONFIG[entry.difficulty]?.label || entry.difficulty;

        return (
          <div
            key={entry.id}
            className={`flex items-center gap-4 p-4 rounded-xl border-2 ${style.bg} ${style.border} transition-all hover:scale-102`}
          >
            <div className="flex-shrink-0">
              {style.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 truncate">{entry.playerName}</div>
              <div className="text-sm text-slate-500">{difficultyLabel}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-orange-500 text-lg">{entry.score}</div>
              <div className="text-xs text-slate-500">
                {formatTime(entry.time)} · {entry.moves}步
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
