import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Star, CheckCircle2, Settings2, X, AlignRight } from 'lucide-react';
import { ar } from '../i18n';
import type { Theme, View } from '../types';
import { getChapterById, getChapters, markChapterAsRead, toggleBookmark, getBookmarks } from '../supabaseClient';

interface ReaderProps {
  novelId: string;
  chapterId: string;
  theme: Theme;
  onNavigate: (v: View) => void;
  onThemeToggle: () => void;
}

const FONT_SIZES = ['text-sm', 'text-base', 'text-lg', 'text-xl'];
const FONT_LABELS = [ar.reader.small, ar.reader.medium, ar.reader.large, ar.reader.extraLarge];
const LINE_HEIGHTS = ['leading-relaxed', 'leading-loose', 'leading-[2.2rem]'];
const LINE_LABELS = [ar.reader.compact, ar.reader.normal, ar.reader.airy];
const WIDTH_CLASSES = ['max-w-lg', 'max-w-2xl', 'max-w-3xl'];
const WIDTH_LABELS = [ar.reader.narrow, ar.reader.medium, 'عريض'];

export default function Reader({
  novelId,
  chapterId,
  theme,
  onNavigate,
  onThemeToggle,
}: ReaderProps) {
  const isDark = theme === 'dark';
  const [fontIdx, setFontIdx] = useState(1);
  const [lineIdx, setLineIdx] = useState(1);
  const [widthIdx, setWidthIdx] = useState(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rtl, setRtl] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);

  const [chapter, setChapter] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [isRead, setIsRead] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadChapter = async () => {
      try {
        const chapterData = await getChapterById(chapterId);
        if (chapterData) {
          setChapter(chapterData);
        }

        const allChapters = await getChapters(novelId);
        setChapters(allChapters);

        const bookmarks = await getBookmarks(novelId);
        setIsFav(bookmarks.includes(chapterId));

        setIsRead(true);
        await markChapterAsRead(chapterId);
      } catch (err) {
        console.error('Error loading chapter:', err);
      } finally {
        setLoading(false);
      }
    };

    loadChapter();
    window.scrollTo({ top: 0 });
  }, [chapterId, novelId]);

  if (loading || !chapter) {
    return <div className={`flex items-center justify-center min-h-screen ${isDark ? 'bg-[#0f1117]' : 'bg-[#f9f7f2]'}`}>
      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>جاري التحميل...</p>
    </div>;
  }

  const chapterIdx = chapters.findIndex(c => c.id === chapterId);
  const prevChapter = chapterIdx > 0 ? chapters[chapterIdx - 1] : null;
  const nextChapter = chapterIdx < chapters.length - 1 ? chapters[chapterIdx + 1] : null;

  const handleToggleFavorite = async () => {
    await toggleBookmark(chapterId);
    setIsFav(!isFav);
  };

  const paragraphs = chapter.content ? chapter.content.split('\n\n').filter((p: string) => p.trim()) : [];

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#0f1117]' : 'bg-[#f9f7f2]'}`}>
      <div dir="rtl" className={`sticky top-14 z-40 border-b ${
        isDark ? 'bg-[#0f1117]/95 border-[#1e2130]' : 'bg-[#f9f7f2]/95 border-gray-200'
      } backdrop-blur-sm`}>
        <div className="max-w-5xl mx-auto px-4 h-11 flex items-center gap-2">
          <button
            onClick={() => onNavigate({ type: 'novel', novelId })}
            className={`flex items-center gap-1.5 text-xs transition-colors mr-auto ${
              isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <ArrowLeft size={13} className="rotate-180" />
            العودة
          </button>

          <span className={`text-xs font-medium flex-1 text-center line-clamp-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            الفصل {chapter.chapter_number}
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={handleToggleFavorite}
              className={`p-1.5 rounded-lg transition-colors ${
                isFav
                  ? 'text-amber-400 hover:text-amber-300'
                  : isDark ? 'text-slate-600 hover:text-amber-400' : 'text-slate-400 hover:text-amber-500'
              }`}
              aria-label="المفضلة"
            >
              <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => setRtl(r => !r)}
              className={`p-1.5 rounded-lg transition-colors text-xs font-bold ${
                rtl
                  ? isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-sky-50 text-sky-600'
                  : isDark ? 'text-slate-600 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
              aria-label={ar.reader.toggleRTL}
              title={ar.reader.toggleRTL}
            >
              <AlignRight size={14} />
            </button>

            <button
              onClick={() => setSettingsOpen(o => !o)}
              className={`p-1.5 rounded-lg transition-colors ${
                settingsOpen
                  ? isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-sky-50 text-sky-600'
                  : isDark ? 'text-slate-600 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
              }`}
              aria-label={ar.reader.readingSettings}
            >
              <Settings2 size={14} />
            </button>
          </div>
        </div>

        {settingsOpen && (
          <div className={`border-t px-4 py-4 ${
            isDark ? 'bg-[#0d1018] border-[#1e2130]' : 'bg-[#f5f3ee] border-gray-200'
          }`}>
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs font-semibold uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {ar.reader.readingSettings}
                </span>
                <button onClick={() => setSettingsOpen(false)} className={`${isDark ? 'text-slate-600 hover:text-slate-300' : 'text-slate-400 hover:text-slate-700'}`}>
                  <X size={13} />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <SettingGroup label={ar.reader.fontSize}>
                  {FONT_LABELS.map((l, i) => (
                    <SettingBtn key={i} active={fontIdx === i} onClick={() => setFontIdx(i)} isDark={isDark}>{l}</SettingBtn>
                  ))}
                </SettingGroup>
                <SettingGroup label={ar.reader.lineHeight}>
                  {LINE_LABELS.map((l, i) => (
                    <SettingBtn key={i} active={lineIdx === i} onClick={() => setLineIdx(i)} isDark={isDark}>{l}</SettingBtn>
                  ))}
                </SettingGroup>
                <SettingGroup label={ar.reader.width}>
                  {WIDTH_LABELS.map((l, i) => (
                    <SettingBtn key={i} active={widthIdx === i} onClick={() => setWidthIdx(i)} isDark={isDark}>{l}</SettingBtn>
                  ))}
                </SettingGroup>
                <SettingGroup label={ar.reader.theme}>
                  <SettingBtn active={isDark} onClick={() => !isDark && onThemeToggle()} isDark={isDark}>{ar.reader.dark}</SettingBtn>
                  <SettingBtn active={!isDark} onClick={() => isDark && onThemeToggle()} isDark={isDark}>{ar.reader.light}</SettingBtn>
                </SettingGroup>
              </div>
            </div>
          </div>
        )}
      </div>

      <div dir={rtl ? 'rtl' : 'ltr'} className={`mx-auto px-4 py-12 ${WIDTH_CLASSES[widthIdx]}`}>
        <h1 className={`text-2xl font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          الفصل {chapter.chapter_number}
        </h1>
        <h2 className={`text-lg font-medium mb-10 ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>
          {chapter.title || `الفصل ${chapter.chapter_number}`}
        </h2>

        <div
          ref={contentRef}
          className={`space-y-5 ${FONT_SIZES[fontIdx]} ${LINE_HEIGHTS[lineIdx]} ${
            isDark ? 'text-slate-300' : 'text-slate-700'
          } font-['Amiri','Scheherazade New',serif]`}
        >
          {paragraphs.map((para: string, i: number) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className={`mt-12 p-4 rounded-lg ${isDark ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className={isDark ? 'text-emerald-400' : 'text-emerald-600'} fill="currentColor" />
            <p className={`text-sm ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              تم حفظ تقدم القراءة الخاص بك
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-16 pt-8 border-t gap-4"
          style={{ borderColor: isDark ? '#1e2130' : '#e5e7eb' }}
        >
          <NavChapterBtn
            chapter={nextChapter}
            direction="next"
            novelId={novelId}
            isDark={isDark}
            onNavigate={onNavigate}
          />
          <NavChapterBtn
            chapter={prevChapter}
            direction="prev"
            novelId={novelId}
            isDark={isDark}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </div>
  );
}

function SettingGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-slate-500 mb-1.5">{label}</p>
      <div className="flex gap-1">{children}</div>
    </div>
  );
}

function SettingBtn({ children, active, onClick, isDark }: { children: React.ReactNode; active: boolean; onClick: () => void; isDark: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
        active
          ? isDark ? 'bg-sky-500 text-white' : 'bg-sky-500 text-white'
          : isDark ? 'bg-[#1a1d2a] text-slate-400 hover:text-slate-200' : 'bg-gray-100 text-slate-500 hover:text-slate-700'
      }`}
    >
      {children}
    </button>
  );
}

function NavChapterBtn({
  chapter,
  direction,
  novelId,
  isDark,
  onNavigate,
}: {
  chapter: { id: string; chapter_number: number; title?: string | null } | null;
  direction: 'prev' | 'next';
  novelId: string;
  isDark: boolean;
  onNavigate: (v: View) => void;
}) {
  if (!chapter) return <div className="flex-1" />;

  return (
    <button
      onClick={() => onNavigate({ type: 'reader', novelId, chapterId: chapter.id })}
      className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-xl border text-sm transition-all ${
        direction === 'next' ? 'justify-start text-right' : 'justify-end text-left'
      } ${isDark
        ? 'border-[#1e2130] hover:border-sky-500/40 hover:bg-[#13161f] text-slate-400 hover:text-slate-200'
        : 'border-gray-200 hover:border-sky-300 hover:bg-gray-50 text-slate-500 hover:text-slate-800'
      }`}
    >
      {direction === 'prev' && <ArrowLeft size={14} className="flex-shrink-0 rotate-180" />}
      <div className={direction === 'next' ? 'text-right' : 'text-left'}>
        <p className="text-xs opacity-60">{direction === 'prev' ? ar.reader.previousChapter : ar.reader.nextChapter}</p>
        <p className="font-medium">الفصل {chapter.chapter_number}: {chapter.title || `الفصل ${chapter.chapter_number}`}</p>
      </div>
      {direction === 'next' && <ArrowRight size={14} className="flex-shrink-0 rotate-180" />}
    </button>
  );
}
