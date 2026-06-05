import { useState, useEffect } from 'react';
import { ArrowLeft, Eye, Star, ImageIcon, Trash2, Plus } from 'lucide-react';
import type { Theme, View } from '../types';
import { ar } from '../i18n';
import ImageUpload from './ImageUpload';
import { getNovelById, getChapters, toggleBookmark, getBookmarks, getReadChapters } from '../supabaseClient';

interface NovelDetailProps {
  novelId: string;
  theme: Theme;
  onNavigate: (v: View) => void;
}

interface NovelData {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
}

interface ChapterData {
  id: string;
  novel_id: string;
  chapter_number: number;
  title: string | null;
  content: string | null;
}

export default function NovelDetail({
  novelId,
  theme,
  onNavigate,
}: NovelDetailProps) {
  const isDark = theme === 'dark';
  const [uploadingNovelId, setUploadingNovelId] = useState<string | null>(null);
  const [novel, setNovel] = useState<NovelData | null>(null);
  const [chapters, setChapters] = useState<ChapterData[]>([]);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [readChapters, setReadChapters] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const novelData = await getNovelById(novelId);
        if (novelData) {
          setNovel(novelData);
          const chaptersData = await getChapters(novelId);
          setChapters(chaptersData);
          const bookmarkIds = await getBookmarks(novelId);
          setBookmarks(new Set(bookmarkIds));
          const readIds = await getReadChapters(novelId);
          setReadChapters(new Set(readIds));
        }
      } catch (err) {
        console.error('Error loading novel:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [novelId]);

  const getDefaultCover = () => {
    const covers: Record<string, string> = {
      'lord-of-the-mysteries': 'https://images.pexels.com/photos/879033/pexels-photo-879033.jpeg?auto=compress&cs=tinysrgb&w=400',
      'shadow-slave': 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=400',
      'reverend-insanity': 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=400',
    };
    return covers[novel?.slug || ''] || 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=400';
  };

  const handleImageSelect = (dataUrl: string) => {
    if (uploadingNovelId && novel) {
      setNovel({ ...novel, cover_image: dataUrl });
      setUploadingNovelId(null);
    }
  };

  const handleToggleFavorite = async (chapterId: string) => {
    await toggleBookmark(chapterId);
    if (bookmarks.has(chapterId)) {
      bookmarks.delete(chapterId);
    } else {
      bookmarks.add(chapterId);
    }
    setBookmarks(new Set(bookmarks));
  };

  if (loading || !novel) return null;

  const coverUrl = novel.cover_image || getDefaultCover();

  return (
    <>
      <main dir="rtl" className="max-w-3xl mx-auto px-4 py-8">
        <button
          onClick={() => onNavigate({ type: 'library' })}
          className={`flex items-center gap-1.5 text-sm mb-6 transition-colors ${
            isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ArrowLeft size={15} className="rotate-180" />
          {ar.novelDetail.backToLibrary}
        </button>

        <div className={`flex gap-5 mb-8 p-5 rounded-2xl border ${
          isDark ? 'bg-[#13161f] border-[#1e2130]' : 'bg-white border-gray-200'
        }`}>
          <div className="relative flex-shrink-0 group">
            <img
              src={coverUrl}
              alt={novel.title}
              className="w-20 h-28 object-cover rounded-xl"
            />
            <button
              onClick={() => setUploadingNovelId(novel.id)}
              className={`absolute inset-0 flex items-center justify-center rounded-xl opacity-0 group-hover:opacity-100 transition-opacity ${
                isDark ? 'bg-black/40 hover:bg-black/60' : 'bg-black/30 hover:bg-black/50'
              }`}
              title={ar.buttons.changeCover}
            >
              <ImageIcon size={16} className="text-sky-300" />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full inline-block ${
              isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-sky-50 text-sky-600'
            }`}>
              مكتبة شخصية
            </span>
            <h1 className={`mt-2 text-xl font-bold leading-snug ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
              {novel.title}
            </h1>
            <p className={`mt-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {chapters.length} {ar.novelDetail.chapters}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-sm font-semibold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            {ar.novelDetail.chapters}
          </h2>
          <button
            onClick={() => onNavigate({ type: 'editor', novelId: novel.id })}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              isDark
                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                : 'bg-sky-500 hover:bg-sky-600 text-white'
            }`}
          >
            <Plus size={14} />
            {ar.buttons.addChapter}
          </button>
        </div>

        <div className={`rounded-2xl border overflow-hidden divide-y ${
          isDark ? 'border-[#1e2130] divide-[#1e2130]' : 'border-gray-200 divide-gray-100'
        }`}>
          {chapters.length === 0 ? (
            <div className={`p-8 text-center ${isDark ? 'bg-[#13161f]' : 'bg-white'}`}>
              <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                لا توجد فصول بعد. أضف فصلك الأول الآن!
              </p>
            </div>
          ) : (
            chapters.map(chapter => {
              const isRead = readChapters.has(chapter.id);
              const isFav = bookmarks.has(chapter.id);

              return (
                <div key={chapter.id} className="flex items-center">
                  <button
                    onClick={() => onNavigate({ type: 'reader', novelId: novel.id, chapterId: chapter.id })}
                    className={`flex-1 flex items-center gap-3 px-4 py-3.5 text-right transition-colors ${
                      isDark ? 'hover:bg-[#1a1d2a]' : 'hover:bg-gray-50'
                    } ${isRead ? (isDark ? 'bg-[#111318]' : 'bg-gray-50/60') : (isDark ? 'bg-[#13161f]' : 'bg-white')}`}
                  >
                    <span className={`text-sm font-medium leading-snug flex-1 ${
                      isRead
                        ? isDark ? 'text-slate-500' : 'text-slate-400'
                        : isDark ? 'text-slate-200' : 'text-slate-800'
                    }`}>
                      {chapter.title || `الفصل ${chapter.chapter_number}`}
                    </span>
                    <span className={`text-xs font-mono w-12 flex-shrink-0 text-left ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                      #{String(chapter.chapter_number).padStart(3, '0')}
                    </span>
                    {isRead && (
                      <Eye
                        size={14}
                        className={isDark ? 'text-emerald-500 flex-shrink-0' : 'text-emerald-500 flex-shrink-0'}
                        aria-label="مقروء"
                      />
                    )}
                  </button>
                  <button
                    onClick={() => handleToggleFavorite(chapter.id)}
                    className={`px-4 py-3.5 transition-colors flex-shrink-0 ${
                      isDark
                        ? isFav ? 'text-amber-400 hover:text-amber-300' : 'text-slate-700 hover:text-amber-400'
                        : isFav ? 'text-amber-500 hover:text-amber-400' : 'text-slate-300 hover:text-amber-500'
                    }`}
                    aria-label={isFav ? ar.buttons.removeFromFavorites : ar.buttons.addToFavorites}
                  >
                    <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>
              );
            })
          )}
        </div>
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


