interface PuzzlePieceProps {
  imageUrl: string;
  isSelected: boolean;
  isCorrect: boolean;
  onClick: () => void;
  size: number;
  rotation?: number;
}

export function PuzzlePiece({ imageUrl, isSelected, isCorrect, onClick, size, rotation = 0 }: PuzzlePieceProps) {
  return (
    <button
      onClick={onClick}
      className={`relative transition-all duration-200 transform overflow-hidden flex-shrink-0 ${
        isSelected
          ? 'ring-4 ring-orange-500 scale-105 z-10 shadow-2xl'
          : 'hover:scale-102 hover:shadow-lg'
      } ${isCorrect ? 'ring-2 ring-green-400' : ''}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
      }}
    >
      <img
        src={imageUrl}
        alt="拼图块"
        className="w-full h-full object-cover block transition-transform duration-200"
        style={{ transform: `rotate(${rotation}deg)` }}
        draggable={false}
        loading="eager"
      />
      {isSelected && (
        <div className="absolute inset-0 bg-orange-500 bg-opacity-20 pointer-events-none" />
      )}
      {rotation !== 0 && (
        <div className="absolute top-1 right-1 w-5 h-5 bg-gray-800 bg-opacity-70 rounded-full flex items-center justify-center text-white text-xs pointer-events-none">
          ↻
        </div>
      )}
    </button>
  );
}
