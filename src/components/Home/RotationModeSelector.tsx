import { RotationMode, ROTATION_MODE_CONFIG } from '../../types';

interface RotationModeSelectorProps {
  selectedMode: RotationMode;
  onSelect: (mode: RotationMode) => void;
}

export function RotationModeSelector({ selectedMode, onSelect }: RotationModeSelectorProps) {
  const modes = Object.entries(ROTATION_MODE_CONFIG) as [RotationMode, typeof ROTATION_MODE_CONFIG[RotationMode]][];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-800">旋转模式</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {modes.map(([key, config]) => (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className={`p-4 rounded-xl transition-all duration-200 ${
              selectedMode === key
                ? 'bg-gradient-to-br from-teal-500 to-teal-600 text-white shadow-lg scale-105'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <div className="text-center">
              <div className="font-bold text-sm">{config.label}</div>
              <div className="text-xs opacity-75 mt-1">{config.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
