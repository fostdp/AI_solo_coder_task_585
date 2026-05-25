import { Clock, Move, Trophy } from 'lucide-react';
import { formatTime } from '../../utils/scoreCalculator';

interface StatusBarProps {
  timeElapsed: number;
  moves: number;
  score: number;
}

export function StatusBar({ timeElapsed, moves, score }: StatusBarProps) {
  const stats = [
    { icon: Clock, label: '用时', value: formatTime(timeElapsed), color: 'text-blue-500', bg: 'bg-blue-50' },
    { icon: Move, label: '步数', value: moves.toString(), color: 'text-green-500', bg: 'bg-green-50' },
    { icon: Trophy, label: '得分', value: score.toString(), color: 'text-orange-500', bg: 'bg-orange-50' },
  ];

  return (
    <div className="flex justify-center gap-4 md:gap-8">
      {stats.map(({ icon: Icon, label, value, color, bg }) => (
        <div key={label} className={`${bg} rounded-2xl px-6 py-4 text-center min-w-28 shadow-md`}>
          <Icon className={`w-6 h-6 mx-auto mb-2 ${color}`} />
          <div className="text-sm text-slate-500">{label}</div>
          <div className={`text-2xl font-bold ${color}`}>{value}</div>
        </div>
      ))}
    </div>
  );
}
