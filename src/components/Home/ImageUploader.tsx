import { useState, useCallback } from 'react';
import { Upload, X } from 'lucide-react';
import { fileToDataUrl } from '../../utils/imageProcessor';

interface ImageUploaderProps {
  uploadedImage: string | null;
  onUpload: (image: string) => void;
  onClear: () => void;
}

export function ImageUploader({ uploadedImage, onUpload, onClear }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await fileToDataUrl(file);
        onUpload(dataUrl);
      } catch (error) {
        console.error('Failed to read file:', error);
      }
    }
  }, [onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  if (uploadedImage) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-800">已上传图片</h3>
        <div className="relative inline-block">
          <div className="aspect-square w-48 rounded-xl overflow-hidden shadow-lg ring-4 ring-orange-500">
            <img
              src={uploadedImage}
              alt="已上传"
              className="w-full h-full object-cover"
            />
          </div>
          <button
            onClick={onClear}
            className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-800">或上传自定义图片</h3>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
          isDragging
            ? 'border-orange-500 bg-orange-50'
            : 'border-slate-300 hover:border-orange-400 hover:bg-slate-50'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          id="image-upload"
        />
        <label htmlFor="image-upload" className="cursor-pointer">
          <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-orange-500' : 'text-slate-400'}`} />
          <p className="text-slate-600">
            拖拽图片到这里，或 <span className="text-orange-500 font-medium">点击上传</span>
          </p>
          <p className="text-sm text-slate-400 mt-2">支持 JPG、PNG 格式</p>
        </label>
      </div>
    </div>
  );
}
