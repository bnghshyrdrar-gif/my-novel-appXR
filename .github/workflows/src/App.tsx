import { useState } from 'react';
import Navbar from './components/Navbar';
import Library from './components/Library';
import NovelDetail from './components/NovelDetail';
import Reader from './components/Reader';
import Favorites from './components/Favorites';
import ChapterEditor from './components/ChapterEditor';
import { useStore } from './useStore';
import type { View } from './types';

export default function App() {
  const { theme, setTheme } = useStore();
  const [view, setView] = useState<View>({ type: 'library' });

  const isDark = theme === 'dark';

  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark');

  return (
    <div dir="rtl" className={`min-h-screen transition-colors duration-200 ${isDark ? 'bg-[#0f1117]' : 'bg-[#f9f7f2]'}`}>
      <Navbar
        theme={theme}
        onThemeToggle={toggleTheme}
        view={view}
        onNavigate={setView}
      />

      {view.type === 'library' && (
        <Library
          theme={theme}
          onNavigate={setView}
        />
      )}

      {view.type === 'novel' && (
        <NovelDetail
          novelId={view.novelId}
          theme={theme}
          onNavigate={setView}
        />
      )}

      {view.type === 'reader' && (
        <Reader
          novelId={view.novelId}
          chapterId={view.chapterId}
          theme={theme}
          onNavigate={setView}
          onThemeToggle={toggleTheme}
        />
      )}

      {view.type === 'favorites' && (
        <Favorites
          theme={theme}
          onNavigate={setView}
        />
      )}

      {view.type === 'editor' && (
        <ChapterEditor
          novelId={view.novelId}
          chapterId={view.chapterId}
          theme={theme}
          onNavigate={setView}
        />
      )}
    </div>
  );
}

