import { useState, useEffect } from 'react';
import { BookOpen, ImageIcon } from 'lucide-react';
import { ar } from '../i18n';
import type { Theme, View } from '../types';
import { getNovels, getChapters, updateNovelCover } from '../supabaseClient';
import ImageUpload from './ImageUpload';

interface LibraryProps {
  theme: Theme;
  onNavigate: (v: View) => void;
}

interface NovelWithChapterCount {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  chapterCount: number;
}

export default function Library({ theme, onNavigate }: LibraryProps) {
  const isDark = theme === 'dark';
  const [novels, setNovels] = useState<NovelWithChapterCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingNovelId, setUploadingNovelId] = useState<string | null>(null);

  useEffect(() => {
    const loadNovels = async () => {
      try {
        const novelsList = await getNovels();
        const novelsWithCounts = await Promise.all(
          novelsList.map(async (novel) => {
            const chapters = await getChapters(novel.id);
            return {
              ...novel,
              chapterCount: chapters.length,
            };
          })
        );
        setNovels(novelsWithCounts);
      } catch (err) {
        console.error('Error loading novels:', err);
      } finally {
        setLoading(false);
      }
    };

    loadNovels();
  }, []);

  const getDefaultCover = (slug: string) => {
    const covers: Record<string, string> = {
      'lord-of-the-mysteries': 'https://images.pexels.com/photos/879033/pexels-photo-879033.jpeg?auto=compress&cs=tinysrgb&w=400',
      'shadow-slave': 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=400',
      'reverend-insanity': 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=400',
    };
    return covers[slug] || 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=400';
  };

  const handleImageSelect = async (dataUrl: string) => {
    if (uploadingNovelId) {
      await updateNovelCover(uploadingNovelId, dataUrl);
      setNovels(novels.map(n =>
        n.id === uploadingNovelId ? { ...n, cover_image: dataUrl } : n
      ));
      setUploadingNovelId(null);
    }
  };

  return (
    <>
      <main dir="rtl" className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className={`text-2xl font-bold tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            {ar.library.title}
          </h1>
          <p className={`mt-1 text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            {ar.library.subtitle}
          </p>
        </div>

        {loading ? (
          <div className={`text-center py-12 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            جاري التحميل...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {novels.map(novel => {
              const coverUrl = novel.cover_image || getDefaultCover(novel.slug);

              return (
                <button
                  key={novel.id}
                  onClick={() => onNavigate({ type: 'novel', novelId: novel.id })}
                  className={`group text-right rounded-2xl overflow-hidden border transition-all duration-200 ${
                    isDark
                      ? 'bg-[#13161f] border-[#1e2130] hover:border-sky-500/40 hover:shadow-[0_0_30px_rgba(14,165,233,0.08)]'
                      : 'bg-white border-gray-200 hover:border-sky-300 hover:shadow-lg'
                  }`}
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={coverUrl}
                      alt={novel.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadingNovelId(novel.id);
                      }}
                      className={`absolute top-2 left-2 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 ${
                        isDark ? 'bg-black/40 hover:bg-black/60 text-sky-300' : 'bg-black/30 hover:bg-black/50 text-sky-200'
                      }`}
                      title={ar.buttons.changeCover}
                    >
                      <ImageIcon size={16} />
                    </button>

                    <div className="absolute bottom-3 right-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-100 text-sky-700'
                      }`}>
                        رواية
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h2 className={`font-bold text-base leading-snug ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                      {novel.title}
                    </h2>
                    <p className={`text-xs mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      مكتبة شخصية
                    </p>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={isDark ? 'text-slate-500' : 'text-slate-500'}>
                          {novel.chapterCount} فصول
                        </span>
                        <span className={`flex items-center gap-1 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                          <BookOpen size={12} />
                          {ar.library.chapters}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {uploadingNovelId && (
        <ImageUpload
          isDark={isDark}
          onImageSelect={handleImageSelect}
          onCancel={() => setUploadingNovelId(null)}
        />
      )}
    </>
  );
}
