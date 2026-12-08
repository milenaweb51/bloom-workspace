import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Theme } from '../hooks/useTheme';
import { sectionLinks, type Section } from '../hooks/useWorkspaceLayout';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

function BrandLogo() {
  return (
    <div className="brand" lang="en">
      <svg className="brand-mark" viewBox="0 0 42 42" aria-hidden="true">
        <circle cx="21" cy="21" r="20" fill="none" stroke="currentColor" />
        <path
          d="M20.9 32C20.8 25.5 22.2 19.8 27.1 14.3M21.3 25.8C14 26.4 11.6 21.3 11 16.7C16 16.5 20.8 20.3 21.3 25.8ZM23.5 20.8C22 14.9 26.4 10.1 32 9.7C32.5 15.2 29.5 19.9 23.5 20.8Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.25"
        />
      </svg>
      <span className="brand-name">
        BLOOM<span>.</span>
      </span>
    </div>
  );
}

function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const nextThemeLabel = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={nextThemeLabel}
      title={nextThemeLabel}
      onClick={onToggle}
    >
      {theme === 'dark' ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  );
}

interface HeaderProps {
  theme: Theme;
  onThemeToggle: () => void;
  section: Section;
  specimenCount: number;
}

export function Header({ theme, onThemeToggle, section, specimenCount }: HeaderProps) {
  const [date, setDate] = useState(() => new Date());

  useEffect(() => {
    const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    const timer = window.setTimeout(() => setDate(new Date()), tomorrow.getTime() - Date.now());
    return () => window.clearTimeout(timer);
  }, [date]);

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return (
    <header className="site-header">
      <div className="header-brand">
        <BrandLogo />
        <p className="header-signature" lang="en">
          THE LIVING
          <br />
          HERBARIUM
        </p>
      </div>
      <nav className="header-navigation" aria-label="Разделы BLOOM">
        <a href={sectionLinks.tasks} aria-current={section === 'tasks' ? 'page' : undefined}>
          Мои задачи
        </a>
        <a
          href={sectionLinks.herbarium}
          aria-current={section === 'herbarium' ? 'page' : undefined}
        >
          Гербарий
          {specimenCount > 0 && <span>{String(specimenCount).padStart(2, '0')}</span>}
        </a>
      </nav>
      <div className="header-tools">
        <time className="header-date" dateTime={`${date.getFullYear()}-${month}-${day}`}>
          {dateFormatter.format(date)}
        </time>
        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </div>
    </header>
  );
}
