import { useState, useRef } from 'react';
import { ArrowLeft, FileText, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { ar } from '../i18n';
import type { Theme, View } from '../types';
import { saveChapter, getNovelById } from '../supabaseClient';

interface ChapterEditorProps {
  novelId: string;
  chapterId?: string;
  theme: Theme;
  onNavigate: (v: View) => void;
}

export default function ChapterEditor({
  novelId,
  theme,
  onNavigate,
}: ChapterEditorProps) {
  const isDark = theme === 'dark';
  const [chapterNumber, setChapterNumber] = useState<number>(1);
  const [chapterTitle, setChapterTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [novel, setNovel] = useState<any>(null);

  useState(() => {
    getNovelById(novelId).then(setNovel);
  });

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setStatus('saving');
      const text = await file.text();
      setContent(text);
      setStatus('idle');
    } catch (err) {
      setStatus('error');
      setErrorMsg(ar.editor.error);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) {
      setStatus('error');
      setErrorMsg('يرجى إضافة محتوى الفصل');
      return;
    }

    try {
      setStatus('saving');
      await saveChapter(novelId, chapterNumber, chapterTitle || `الفصل ${chapterNumber}`, content);
      setStatus('saved');
      setTimeout(() => {
        onNavigate({ type: 'novel', novelId });
      }, 1500);
    } catch (err) {
      setStatus('error');
      setErrorMsg(ar.editor.error);
    }
  };

  return (
    <main dir="rtl" className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => onNavigate({ type: 'novel', novelId })}
        className={`flex items-center gap-1.5 text-sm mb-6 transition-colors ${
          isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <ArrowLeft size={15} className="rotate-180" />
        {ar.editor.backToNovel}
      </button>

      <div className={`p-6 rounded-2xl border ${
        isDark ? 'bg-[#13161f] border-[#1e2130]' : 'bg-white border-gray-200'
      }`}>
        <h1 className={`text-2xl font-bold mb-6 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          {ar.editor.title}
        </h1>

        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {ar.editor.chapterNumber}
              </label>
              <input
                type="number"
                min="1"
                value={chapterNumber}
                onChange={(e) => setChapterNumber(Math.max(1, parseInt(e.target.value) || 1))}
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  isDark
                    ? 'bg-[#0f1117] border-[#1e2130] text-slate-100 focus:border-sky-500'
                    : 'bg-white border-gray-300 text-slate-900 focus:border-sky-500'
                } focus:outline-none`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {ar.editor.chapterTitle}
              </label>
              <input
                type="text"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                placeholder={`الفصل ${chapterNumber}`}
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  isDark
                    ? 'bg-[#0f1117] border-[#1e2130] text-slate-100 placeholder-slate-600 focus:border-sky-500'
                    : 'bg-white border-gray-300 text-slate-900 placeholder-slate-400 focus:border-sky-500'
                } focus:outline-none`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {ar.editor.pasteText}
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="الصق محتوى الفصل هنا أو استورد ملف نصي..."
              className={`w-full h-96 px-4 py-3 rounded-lg border transition-colors resize-none ${
                isDark
                  ? 'bg-[#0f1117] border-[#1e2130] text-slate-100 placeholder-slate-600 focus:border-sky-500'
                  : 'bg-white border-gray-300 text-slate-900 placeholder-slate-400 focus:border-sky-500'
              } focus:outline-none`}
            />
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                isDark
                  ? 'bg-[#1e2839] hover:bg-[#243447] text-slate-200'
                  : 'bg-gray-100 hover:bg-gray-200 text-slate-700'
              }`}
            >
              <FileText size={16} />
              {ar.editor.importFile}
            </button>
          </div>
        </div>

        {status === 'error' && (
          <div className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${
            isDark ? 'bg-red-500/15 text-red-400' : 'bg-red-50 text-red-700'
          }`}>
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <p className="text-sm">{errorMsg}</p>
          </div>
        )}

        {status === 'saved' && (
          <div className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${
            isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-700'
          }`}>
            <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
            <p className="text-sm">{ar.editor.saved}</p>
          </div>
        )}

        <div className="flex gap-3 justify-end">
          <button
            onClick={() => onNavigate({ type: 'novel', novelId })}
            className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
              isDark
                ? 'bg-[#1e2130] hover:bg-[#262d3a] text-slate-200'
                : 'bg-gray-200 hover:bg-gray-300 text-slate-700'
            }`}
          >
            {ar.editor.cancel}
          </button>
          <button
            onClick={handleSave}
            disabled={status === 'saving'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
              status === 'saving'
                ? isDark ? 'bg-sky-500/50 text-slate-300' : 'bg-sky-200 text-slate-500'
                : isDark ? 'bg-sky-600 hover:bg-sky-500 text-white' : 'bg-sky-500 hover:bg-sky-600 text-white'
            }`}
          >
            <Save size={16} />
            {status === 'saving' ? 'جاري الحفظ...' : ar.editor.save}
          </button>
        </div>
      </div>
    </main>
  );
}
