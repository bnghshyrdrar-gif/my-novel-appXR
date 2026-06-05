import { useState, useEffect } from 'react';
import { Star, Eye, ArrowRight, BookMarked } from 'lucide-react';
import { ar } from '../i18n';
import type { Theme, View } from '../types';
import { getNovels, getChapters, getBookmarks, getReadChapters, toggleBookmark } from '../supabaseClient';

interface FavoritesProps {
  theme: Theme;
  onNavigate: (v: View) => void;
}

type FavEntry = {
  novelId: string;
  novelTitle: string;
  novelCover: string | null;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string | null;
  isRead: boolean;
};

export default function Favorites({ theme, onNavigate }: FavoritesProps) {
  const isDark = theme === 'dark';
  const [entries, setEntries] = useState<FavEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const novels = await getNovels();
        const allEntries: FavEntry[] = [];

        for (const novel of novels) {
          const chapters = await getChapters(novel.id);
          const bookmarks = await getBookmarks(novel.id);
          const readChs = await getReadChapters(novel.id);

          for (const chapter of chapters) {
            if (bookmarks.includes(chapter.id)) {
              allEntries.push({
                novelId: novel.id,
                novelTitle: novel.title,
                novelCover: novel.cover_image,
                chapterId: chapter.id,
                chapterNumber: chapter.chapter_number,
                chapterTitle: chapter.title,
                isRead: readChs.includes(chapter.id),
              });
            }
          }
        }

        setEntries(allEntries);
      } catch (err) {
        console.error('Error loading favorites:', err);
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, []);

  const getDefaultCover = (slug: string) => {
    const covers: Record<string, string> = {
      'lord-of-the-mysteries': 'https://images.pexels.com/photos/879033/pexels-photo-879033.jpeg?auto=compress&cs=tinysrgb&w=400',
      'shadow-slave': 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=400',
      'reverend-insanity': 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=400',
    };
    return covers[slug] || 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=400';
  };

  const handleRemoveFavorite = async (chapterId: string) => {
    await toggleBookmark(chapterId);
    setEntries(entries.filter(e => e.chapterId !== chapterId));
  };

  const groupedByNovel = entries.reduce((acc, entry) => {
    if (!acc[entry.novelId]) {
      acc[entry.novelId] = [];
    }
    acc[entry.novelId].push(entry);
    return acc;
  }, {} as Record<string, FavEntry[]>);

  return (
    <main dir="rtl" className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className={`p-2 rounded-xl ${isDark ? 'bg-amber-500/10' : 'bg-amber-50'}`}>
          <BookMarked size={20} className={isDark ? 'text-amber-400' : 'text-amber-500'} />
        </div>
        <div>
          <h1 className={`text-2xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
            {ar.favorites.title}
          </h1>
          <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            {entries.length} {entries.length === 1 ? ar.favorites.bookmarked : ar.favorites.bookmarkedChapters}
          </p>
        </div>
      </div>

      {loading ? (
        <div className={`text-center py-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          جاري التحميل...
        </div>
      ) : entries.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${isDark ? 'border-[#1e2130] bg-[#13161f]' : 'border-gray-200 bg-white'}`}>
          <Star size={32} className={`mx-auto mb-3 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
          <p className={`font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{ar.favorites.noFavorites}</p>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
            {ar.favorites.noFavoritesSubtitle}
          </p>
          <button
            onClick={() => onNavigate({ type: 'library' })}
            className={`mt-5 text-sm inline-flex items-center gap-1.5 ${isDark ? 'text-sky-400 hover:text-sky-300' : 'text-sky-600 hover:text-sky-500'}`}
          >
            {ar.favorites.browseLibrary} <ArrowRight size={13} />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(groupedByNovel).map(([novelId, novelEntries]) => {
            const firstEntry = novelEntries[0];
            return (
              <div key={novelId} className={`rounded-2xl border overflow-hidden ${isDark ? 'border-[#1e2130]' : 'border-gray-200'}`}>
                <div className={`flex items-center gap-3 px-4 py-3 border-b ${isDark ? 'bg-[#0d1018] border-[#1e2130]' : 'bg-gray-50 border-gray-100'}`}>
                  <img
                    src={firstEntry.novelCover || getDefaultCover('')}
                    alt=""
                    className="w-7 h-9 object-cover rounded"
                  />
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {firstEntry.novelTitle}
                  </span>
                  <span className={`ml-auto text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                    {novelEntries.length} {ar.favorites.saved}
                  </span>
                </div>

                <div className={`divide-y ${isDark ? 'divide-[#1a1d2a]' : 'divide-gray-50'}`}>
                  {novelEntries.map(entry => (
                    <div key={entry.chapterId} className="flex items-center">
                      <button
                        onClick={() => onNavigate({ type: 'reader', novelId: entry.novelId, chapterId: entry.chapterId })}
                        className={`flex-1 flex items-center gap-3 px-4 py-3.5 text-right transition-colors ${
                          isDark ? 'bg-[#13161f] hover:bg-[#1a1d2a]' : 'bg-white hover:bg-gray-50'
                        }`}
                      >
                        <span className={`text-sm font-medium flex-1 ${entry.isRead ? (isDark ? 'text-slate-500' : 'text-slate-400') : (isDark ? 'text-slate-200' : 'text-slate-800')}`}>
                          {entry.chapterTitle || `الفصل ${entry.chapterNumber}`}
                        </span>
                        <span className={`text-xs font-mono w-7 flex-shrink-0 text-left ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                          {String(entry.chapterNumber).padStart(2, '0')}
                        </span>
                        {entry.isRead && (
                          <Eye size={13} className="text-emerald-500 flex-shrink-0" />
                        )}
                        <ArrowRight size={13} className={`flex-shrink-0 rotate-180 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                      </button>
                      <button
                        onClick={() => handleRemoveFavorite(entry.chapterId)}
                        className={`px-4 py-3.5 transition-colors flex-shrink-0 text-amber-400 hover:text-amber-300`}
                        aria-label={ar.buttons.removeFromFavorites}
                      >
                        <Star size={14} fill="currentColor" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
