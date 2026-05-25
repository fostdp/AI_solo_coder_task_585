import { SYSTEM_IMAGES } from '../../types';

interface ImageGalleryProps {
  selectedImage: string | null;
  onSelect: (image: string) => void;
}

export function ImageGallery({ selectedImage, onSelect }: ImageGalleryProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-800">选择系统图片</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {SYSTEM_IMAGES.map((imageObj, index) => (
          <button
            key={index}
            onClick={() => onSelect(imageObj.url)}
            className={`relative aspect-square rounded-xl overflow-hidden transition-all duration-300 transform hover:scale-105 ${
              selectedImage === imageObj.url
                ? 'ring-4 ring-orange-500 shadow-xl scale-105'
                : 'ring-2 ring-transparent hover:ring-orange-300 shadow-md'
            }`}
          >
            <img
              src={imageObj.url}
              alt={imageObj.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
              <p className="text-white text-sm font-medium truncate">{imageObj.name}</p>
            </div>
            {selectedImage === imageObj.url && (
              <div className="absolute inset-0 bg-orange-500 bg-opacity-20 flex items-center justify-center">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
