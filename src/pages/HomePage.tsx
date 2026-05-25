import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Puzzle, Globe, Upload, Users } from 'lucide-react';
import { ImageGallery } from '../components/Home/ImageGallery';
import { ImageUploader } from '../components/Home/ImageUploader';
import { DifficultySelector } from '../components/Home/DifficultySelector';
import { GameModeSelector } from '../components/Home/GameModeSelector';
import { RotationModeSelector } from '../components/Home/RotationModeSelector';
import { Button } from '../components/Common/Button';
import { Difficulty, GameMode, RotationMode, DIFFICULTY_CONFIG } from '../types';
import { saveGameConfig, saveCommunityPuzzle } from '../utils/storage';

export function HomePage() {
  const navigate = useNavigate();
  const [selectedSystemImage, setSelectedSystemImage] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [gameMode, setGameMode] = useState<GameMode>('single');
  const [rotationMode, setRotationMode] = useState<RotationMode>('none');
  const [puzzleName, setPuzzleName] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);

  const selectedImage = uploadedImage || selectedSystemImage;

  const handleStartGame = () => {
    if (!selectedImage) return;

    saveGameConfig({
      image: selectedImage,
      difficulty: selectedDifficulty,
      gridSize: DIFFICULTY_CONFIG[selectedDifficulty].gridSize,
      mode: gameMode,
      rotationMode: rotationMode,
    });

    navigate('/game');
  };

  const handlePublish = () => {
    if (!selectedImage || !puzzleName || !authorName) return;
    
    saveCommunityPuzzle({
      name: puzzleName,
      author: authorName,
      imageUrl: selectedImage,
      difficulty: selectedDifficulty,
    });
    
    setShowPublishModal(false);
    setPuzzleName('');
    setAuthorName('');
  };

  const handleClearUpload = () => {
    setUploadedImage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-orange-50 to-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl shadow-xl mb-6 animate-bounce">
            <Puzzle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent mb-4">
            拼图挑战馆
          </h1>
          <p className="text-lg text-slate-600">选择图片，开始你的拼图之旅！</p>
        </div>

        <div className="flex justify-center gap-4 mb-6">
          <Button variant="outline" onClick={() => navigate('/community')}>
            <Globe className="w-5 h-5 mr-2" />
            社区拼图
          </Button>
          {uploadedImage && (
            <Button variant="secondary" onClick={() => setShowPublishModal(true)}>
              <Upload className="w-5 h-5 mr-2" />
              发布到社区
            </Button>
          )}
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-8">
          <ImageGallery
            selectedImage={selectedSystemImage}
            onSelect={(image) => {
              setSelectedSystemImage(image);
              setUploadedImage(null);
            }}
          />

          <div className="border-t border-slate-200 pt-8">
            <ImageUploader
              uploadedImage={uploadedImage}
              onUpload={(image) => {
                setUploadedImage(image);
                setSelectedSystemImage(null);
              }}
              onClear={handleClearUpload}
            />
          </div>

          <div className="border-t border-slate-200 pt-8">
            <GameModeSelector
              selectedMode={gameMode}
              onSelect={setGameMode}
            />
          </div>

          <div className="border-t border-slate-200 pt-8">
            <RotationModeSelector
              selectedMode={rotationMode}
              onSelect={setRotationMode}
            />
          </div>

          <div className="border-t border-slate-200 pt-8">
            <DifficultySelector
              selectedDifficulty={selectedDifficulty}
              onSelect={setSelectedDifficulty}
            />
          </div>

          <div className="pt-4 text-center">
            <Button
              size="lg"
              onClick={handleStartGame}
              disabled={!selectedImage}
              className="min-w-64"
            >
              {gameMode === 'coop' && <Users className="w-5 h-5 mr-2" />}
              🎮 开始游戏
            </Button>
            {!selectedImage && (
              <p className="text-sm text-slate-400 mt-3">请先选择一张图片</p>
            )}
          </div>
        </div>

        <div className="text-center mt-8 text-slate-400 text-sm">
          <p>提示：点击两个拼图块进行交换，再次点击已选中的拼图块可旋转</p>
        </div>
      </div>

      {showPublishModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">发布到社区</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  拼图名称
                </label>
                <input
                  type="text"
                  value={puzzleName}
                  onChange={(e) => setPuzzleName(e.target.value)}
                  placeholder="给你的拼图起个名字"
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  作者名称
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="你的昵称"
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setShowPublishModal(false)} className="flex-1">
                  取消
                </Button>
                <Button onClick={handlePublish} disabled={!puzzleName || !authorName} className="flex-1">
                  发布
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
