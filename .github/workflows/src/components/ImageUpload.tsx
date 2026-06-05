import { useState, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { ar } from '../i18n';

interface ImageUploadProps {
  onImageSelect: (dataUrl: string) => void;
  onCancel?: () => void;
  isDark: boolean;
}

export default function ImageUpload({ onImageSelect, onCancel, isDark }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError(ar.imageUpload.invalidFile);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(ar.imageUpload.fileTooLarge);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setError('');
      onImageSelect(dataUrl);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setError(ar.imageUpload.failedToRead);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div dir="rtl" className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
      isDark ? 'bg-black/50' : 'bg-black/30'
    }`}>
      <div className={`rounded-2xl border p-6 max-w-sm w-full ${
        isDark ? 'bg-[#13161f] border-[#1e2130]' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            {ar.imageUpload.title}
          </h3>
          <button
            onClick={onCancel}
            className={`p-1 rounded-lg transition-colors ${
              isDark ? 'text-slate-500 hover:text-slate-300 hover:bg-[#1a1d2a]' : 'text-slate-400 hover:text-slate-600 hover:bg-gray-100'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          className={`w-full border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            isDark
              ? 'border-[#2a2f45] hover:border-sky-500/50 hover:bg-sky-500/5'
              : 'border-gray-300 hover:border-sky-400 hover:bg-sky-50'
          }`}
        >
          <Upload size={24} className={`mx-auto mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <p className={`font-medium text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            {ar.imageUpload.clickToBrowse}
          </p>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>
            {ar.imageUpload.fileRequirements}
          </p>
        </button>

        {error && (
          <p className="mt-3 text-sm text-red-500 text-center">{error}</p>
        )}

        <button
          onClick={onCancel}
          className={`w-full mt-4 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            isDark
              ? 'bg-[#1a1d2a] text-slate-300 hover:text-slate-100'
              : 'bg-gray-100 text-slate-700 hover:text-slate-900'
          }`}
        >
          {ar.imageUpload.cancel}
        </button>
      </div>
    </div>
  );
}
