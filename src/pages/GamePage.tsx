import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, RotateCcw, User, Users, Clock, Zap } from 'lucide-react';
import { PuzzleGrid } from '../components/Game/PuzzleGrid';
import { StatusBar } from '../components/Game/StatusBar';
import { Button } from '../components/Common/Button';
import { usePuzzleLogic } from '../hooks/usePuzzleLogic';
import { useGameTimer } from '../hooks/useGameTimer';
import { getGameConfig, saveGameConfig } from '../utils/storage';
import { calculateScore } from '../utils/scoreCalculator';
import { GameMode, DIFFICULTY_CONFIG, Difficulty } from '../types';

interface GameConfig {
  image: string;
  difficulty: Difficulty;
  gridSize: number;
  mode?: GameMode;
  rotationMode?: string;
}

export function GamePage() {
  const navigate = useNavigate();
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);

  useEffect(() => {
    const config = getGameConfig();
    if (!config) {
      navigate('/');
      return;
    }
    setGameConfig(config as GameConfig);
  }, [navigate]);

  const gameMode: GameMode = gameConfig?.mode || 'single';
  const rotationMode = gameConfig?.rotationMode || 'none';
  const timeLimit = DIFFICULTY_CONFIG[gameConfig?.difficulty || 'medium'].timeLimit;

  const {
    pieces,
    moves,
    isComplete,
    isPreviewMode,
    setIsPreviewMode,
    isLoading,
    resetPuzzle,
    handlePieceClick,
    selectedPiece,
    currentPlayer,
    playerScores,
    switchPlayer,
  } = usePuzzleLogic({
    imageUrl: gameConfig?.image || '',
    gridSize: gameConfig?.gridSize || 4,
    rotationMode: rotationMode as any,
    gameMode: gameMode,
  });

  const { timeElapsed, resetTimer, getTimeRemaining } = useGameTimer(
    !isComplete && !isLoading && pieces.length > 0 && !isTimeUp,
    timeLimit,
    () => {
      if (gameMode === 'battle') {
        setIsTimeUp(true);
      }
    }
  );

  const timeRemaining = timeLimit ? getTimeRemaining() : null;
  const score = calculateScore(timeElapsed, moves, gameConfig?.gridSize || 4);

  useEffect(() => {
    if ((isComplete || isTimeUp) && gameConfig) {
      saveGameConfig({
        ...gameConfig,
        score: gameMode === 'battle' ? playerScores[0] : score,
        time: timeElapsed,
        moves,
      });
      setTimeout(() => navigate('/complete'), 1000);
    }
  }, [isComplete, isTimeUp, gameConfig, score, timeElapsed, moves, navigate, gameMode, playerScores]);

  const handleReset = () => {
    resetPuzzle();
    resetTimer();
    setIsTimeUp(false);
  };

  const handlePreview = () => {
    setShowPreview(true);
    setIsPreviewMode(true);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setIsPreviewMode(false);
  };

  const getModeBadge = () => {
    switch (gameMode) {
      case 'coop':
        return { icon: <Users className="w-5 h-5" />, label: '双人协作', color: 'bg-teal-500' };
      case 'battle':
        return { icon: <Zap className="w-5 h-5" />, label: '限时对战', color: 'bg-red-500' };
      default:
        return { icon: <User className="w-5 h-5" />, label: '单人模式', color: 'bg-orange-500' };
    }
  };

  const badge = getModeBadge();

  if (!gameConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="animate-spin w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-orange-50 to-slate-100 py-6 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5 mr-2" />
            返回首页
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-800">🧩 拼图中...</h1>
            <span className={`${badge.color} text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1`}>
              {badge.icon}
              {badge.label}
            </span>
          </div>
          <div className="w-24" />
        </div>

        {gameMode === 'coop' && (
          <div className="flex justify-center gap-4 mb-4">
            {[0, 1].map((player) => (
              <div
                key={player}
                className={`px-4 py-2 rounded-xl transition-all ${
                  currentPlayer === player
                    ? 'bg-teal-500 text-white shadow-lg scale-105'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span className="font-medium">玩家 {player + 1}</span>
                </div>
                <div className="text-sm text-center mt-1">
                  {playerScores[player]} 分
                </div>
              </div>
            ))}
          </div>
        )}

        {gameMode === 'battle' && timeRemaining !== null && (
          <div className="flex justify-center mb-4">
            <div className={`px-6 py-3 rounded-xl flex items-center gap-2 ${
              timeRemaining <= 30 ? 'bg-red-500 text-white animate-pulse' : 'bg-orange-500 text-white'
            }`}>
              <Clock className="w-5 h-5" />
              <span className="font-bold text-lg">
                {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
        )}

        <div className="mb-6">
          <StatusBar timeElapsed={timeElapsed} moves={moves} score={score} />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-slate-600">正在切割图片...</p>
            </div>
          </div>
        ) : (
          <div className="relative">
            <PuzzleGrid
              pieces={pieces}
              gridSize={gameConfig.gridSize}
              selectedPiece={selectedPiece}
              onPieceClick={handlePieceClick}
              isPreviewMode={isPreviewMode}
            />

            {showPreview && (
              <div
                className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-2xl cursor-pointer"
                onClick={handleClosePreview}
              >
                <div className="bg-white p-4 rounded-xl shadow-2xl">
                  <img
                    src={gameConfig.image}
                    alt="原图预览"
                    className="w-64 h-64 object-cover rounded-lg"
                  />
                  <p className="text-center text-slate-600 mt-2">点击关闭预览</p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-center gap-4 mt-8">
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="w-5 h-5 mr-2" />
            预览原图
          </Button>
          <Button variant="secondary" onClick={handleReset}>
            <RotateCcw className="w-5 h-5 mr-2" />
            重新开始
          </Button>
          {gameMode === 'coop' && (
            <Button onClick={switchPlayer}>
              <Users className="w-5 h-5 mr-2" />
              切换玩家
            </Button>
          )}
        </div>

        {selectedPiece !== null && (
          <div className="text-center mt-4 text-orange-600 font-medium animate-pulse">
            已选中拼图块，点击另一个进行交换，或再次点击旋转
          </div>
        )}

        {isComplete && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-3xl p-8 text-center animate-bounce">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">恭喜完成！</h2>
              <p className="text-slate-600">正在跳转至成绩页面...</p>
            </div>
          </div>
        )}

        {isTimeUp && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-3xl p-8 text-center">
              <div className="text-6xl mb-4">⏰</div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">时间到！</h2>
              <p className="text-slate-600 mb-4">
                最终得分: <span className="font-bold text-orange-500">{score}</span>
              </p>
              <p className="text-slate-500">正在跳转至成绩页面...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
