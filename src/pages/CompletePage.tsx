import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, RotateCcw, Save, Star } from 'lucide-react';
import { Leaderboard } from '../components/Complete/Leaderboard';
import { Button } from '../components/Common/Button';
import { getGameConfig, getLeaderboard, saveToLeaderboard, clearGameConfig } from '../utils/storage';
import { formatTime, getStars } from '../utils/scoreCalculator';
import { Difficulty } from '../types';

interface GameResult {
  score: number;
  time: number;
  moves: number;
  difficulty: Difficulty;
  image: string;
}

export function CompletePage() {
  const navigate = useNavigate();
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [leaderboard, setLeaderboard] = useState(getLeaderboard());
  const [savedHash, setSavedHash] = useState<string | null>(null);

  useEffect(() => {
    const config = getGameConfig();
    if (!config || !('score' in config)) {
      navigate('/');
      return;
    }
    setGameResult(config as GameResult);
  }, [navigate]);

  const handleSave = async () => {
    if (!gameResult || !playerName.trim() || isSaving || saved) return;

    const currentHash = `${playerName.trim()}-${gameResult.score}-${gameResult.time}-${gameResult.moves}`;
    if (savedHash === currentHash) return;

    setIsSaving(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      saveToLeaderboard({
        playerName: playerName.trim(),
        score: gameResult.score,
        time: gameResult.time,
        moves: gameResult.moves,
        difficulty: gameResult.difficulty,
      });

      setLeaderboard(getLeaderboard());
      setSaved(true);
      setSavedHash(currentHash);
      
      clearGameConfig();
    } finally {
      setIsSaving(false);
    }
  };

  const handlePlayAgain = () => {
    if (gameResult) {
      clearGameConfig();
      navigate('/');
    }
  };

  const stars = gameResult ? getStars(gameResult.score) : 0;

  if (!gameResult) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-orange-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-7xl mb-4 animate-bounce">🎉</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent mb-4">
            恭喜完成！
          </h1>
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`w-8 h-8 ${
                  i <= stars
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-slate-300'
                } ${i <= stars ? 'animate-pulse' : ''}`}
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="text-center p-4 bg-blue-50 rounded-2xl">
              <div className="text-3xl font-bold text-blue-500">{formatTime(gameResult.time)}</div>
              <div className="text-sm text-slate-500">用时</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-2xl">
              <div className="text-3xl font-bold text-green-500">{gameResult.moves}</div>
              <div className="text-sm text-slate-500">步数</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-2xl">
              <div className="text-3xl font-bold text-orange-500">{gameResult.score}</div>
              <div className="text-sm text-slate-500">得分</div>
            </div>
          </div>

          {!saved ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  输入你的昵称保存成绩
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="请输入昵称"
                  maxLength={20}
                  disabled={isSaving}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
              </div>
              <Button onClick={handleSave} disabled={!playerName.trim() || isSaving} className="w-full">
                {isSaving ? (
                  <>
                    <div className="w-5 h-5 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    保存成绩
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="text-center py-4 bg-green-50 rounded-xl">
              <div className="text-green-600 font-bold text-lg">✓ 成绩已保存！</div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            🏆 排行榜
          </h2>
          <Leaderboard entries={leaderboard} />
        </div>

        <div className="flex justify-center gap-4">
          <Button variant="secondary" onClick={() => navigate('/')}>
            <Home className="w-5 h-5 mr-2" />
            返回首页
          </Button>
          <Button onClick={handlePlayAgain}>
            <RotateCcw className="w-5 h-5 mr-2" />
            再玩一次
          </Button>
        </div>
      </div>
    </div>
  );
}
