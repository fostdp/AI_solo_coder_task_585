import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Heart, User, Calendar, Trophy } from 'lucide-react';
import { Button } from '../components/Common/Button';
import { CommunityPuzzle, Difficulty, DIFFICULTY_CONFIG } from '../types';
import { getCommunityPuzzles, incrementPuzzlePlays, likePuzzle, saveGameConfig } from '../utils/storage';

export function CommunityPage() {
  const navigate = useNavigate();
  const [puzzles, setPuzzles] = useState<CommunityPuzzle[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'likes'>('newest');

  useEffect(() => {
    loadPuzzles();
  }, []);

  const loadPuzzles = () => {
    const allPuzzles = getCommunityPuzzles();
    let sorted = [...allPuzzles];
    
    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'popular':
        sorted.sort((a, b) => b.plays - a.plays);
        break;
      case 'likes':
        sorted.sort((a, b) => b.likes - a.likes);
        break;
    }
    
    setPuzzles(sorted);
  };

  const handlePlay = (puzzle: CommunityPuzzle) => {
    incrementPuzzlePlays(puzzle.id);
    saveGameConfig({
      image: puzzle.imageUrl,
      difficulty: puzzle.difficulty,
      gridSize: DIFFICULTY_CONFIG[puzzle.difficulty].gridSize,
      mode: 'single',
      rotationMode: 'none',
    });
    navigate('/game');
  };

  const handleLike = (id: string) => {
    likePuzzle(id);
    loadPuzzles();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDifficultyColor = (difficulty: Difficulty) => {
    const colors: Record<Difficulty, string> = {
      easy: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      hard: 'bg-orange-100 text-orange-700',
      expert: 'bg-red-100 text-red-700',
      master: 'bg-purple-100 text-purple-700',
      legend: 'bg-pink-100 text-pink-700',
    };
    return colors[difficulty];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-teal-50 to-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" onClick={() => navigate('/')} className="p-3">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-800">社区拼图</h1>
            <p className="text-slate-600">探索其他玩家分享的精彩拼图</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { key: 'newest', label: '最新发布', icon: <Calendar className="w-4 h-4" /> },
            { key: 'popular', label: '最多游玩', icon: <Play className="w-4 h-4" /> },
            { key: 'likes', label: '最受欢迎', icon: <Heart className="w-4 h-4" /> },
          ].map((option) => (
            <Button
              key={option.key}
              variant={sortBy === option.key ? 'default' : 'outline'}
              onClick={() => setSortBy(option.key as typeof sortBy)}
              className="flex items-center gap-2"
            >
              {option.icon}
              {option.label}
            </Button>
          ))}
        </div>

        {puzzles.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Trophy className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">暂无社区拼图</h3>
            <p className="text-slate-500 mb-6">上传你的图片并发布到社区，成为第一个分享者吧！</p>
            <Button onClick={() => navigate('/')}>
              去发布拼图
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {puzzles.map((puzzle) => (
              <div
                key={puzzle.id}
                className="bg-white rounded-2xl shadow-lg p-4 flex gap-4 items-center hover:shadow-xl transition-shadow"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={puzzle.imageUrl}
                    alt={puzzle.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-slate-800 truncate">{puzzle.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <User className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-600">{puzzle.author}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(puzzle.difficulty)}`}>
                      {DIFFICULTY_CONFIG[puzzle.difficulty].label}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Play className="w-3 h-3" /> {puzzle.plays} 次游玩
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Heart className="w-3 h-3" /> {puzzle.likes} 点赞
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDate(puzzle.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    onClick={() => handleLike(puzzle.id)}
                    className="p-3"
                  >
                    <Heart className="w-5 h-5 text-red-500" />
                  </Button>
                  <Button onClick={() => handlePlay(puzzle)} className="flex items-center gap-2">
                    <Play className="w-5 h-5" />
                    开始
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
