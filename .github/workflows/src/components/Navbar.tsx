import { BookOpen, Star, Sun, Moon, Feather } from 'lucide-react';
import type { Theme, View } from '../types';
import { ar } from '../i18n';

interface NavbarProps {
  theme: Theme;
  onThemeToggle: () => void;
  view: View;
  onNavigate: (v: View) => void;
}

export default function Navbar({ theme, onThemeToggle, view, onNavigate }: NavbarProps) {
  const isDark = theme === 'dark';

  return (
    <header dir="rtl" className={`sticky top-0 z-50 border-b ${isDark ? 'bg-[#0f1117] border-[#1e2130]' : 'bg-white border-gray-200'} backdrop-blur-sm`}>
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => onNavigate({ type: 'library' })}
            className="group"
          >
            <Feather
              size={20}
              className={`transition-colors ${isDark ? 'text-sky-400 group-hover:text-sky-300' : 'text-sky-600 group-hover:text-sky-500'}`}
            />
          </button>
          <button
            onClick={() => onNavigate({ type: 'library' })}
            className={`font-semibold tracking-wide text-sm group-hover:text-sky-400 transition-colors`}
          >
            <span className={`${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
              {ar.nav.appTitle}
            </span>
          </button>
        </div>

        <nav className="flex items-center gap-1">
          <NavBtn
            active={view.type === 'library' || view.type === 'novel' || view.type === 'reader' || view.type === 'editor'}
            onClick={() => onNavigate({ type: 'library' })}
            isDark={isDark}
          >
            <span className="hidden sm:inline">{ar.nav.library}</span>
            <BookOpen size={16} />
          </NavBtn>
          <NavBtn
            active={view.type === 'favorites'}
            onClick={() => onNavigate({ type: 'favorites' })}
            isDark={isDark}
          >
            <span className="hidden sm:inline">{ar.nav.favorites}</span>
            <Star size={16} />
          </NavBtn>

          <div className={`w-px h-5 mx-1 ${isDark ? 'bg-[#2a2f45]' : 'bg-gray-200'}`} />

          <button
            onClick={onThemeToggle}
            className={`p-2 rounded-lg transition-colors ${
              isDark
                ? 'text-slate-400 hover:text-slate-200 hover:bg-[#1e2130]'
                : 'text-slate-500 hover:text-slate-700 hover:bg-gray-100'
            }`}
            aria-label="تبديل المظهر"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </nav>
      </div>
    </header>
  );
}

function NavBtn({
  children,
  active,
  onClick,
  isDark,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  isDark: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? isDark
            ? 'bg-sky-500/15 text-sky-400'
            : 'bg-sky-50 text-sky-600'
          : isDark
          ? 'text-slate-400 hover:text-slate-200 hover:bg-[#1e2130]'
          : 'text-slate-500 hover:text-slate-700 hover:bg-gray-100'
      }`}
    >
      {children}
    </button>
  );
}
