import type { ReactNode } from 'react';
import { useTheme } from '../theme/ThemeContext';
import type { ThemeMode } from '../theme/theme';
import { MonitorIcon, MoonIcon, SunIcon } from './Icons';

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; icon: ReactNode }> = [
  { value: 'system', label: 'Sistem', icon: <MonitorIcon size={14} /> },
  { value: 'light', label: 'Terang', icon: <SunIcon size={14} /> },
  { value: 'dark', label: 'Gelap', icon: <MoonIcon size={14} /> },
];

export function ThemeSwitcher() {
  const { mode, setMode } = useTheme();

  return (
    <div className="theme-switcher" role="group" aria-label="Pilih tema tampilan">
      {THEME_OPTIONS.map((option) => {
        const active = mode === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className={active ? 'theme-option is-active' : 'theme-option'}
            aria-pressed={active}
            title={`Tema: ${option.label}`}
            onClick={() => setMode(option.value)}
          >
            {option.icon}
            <span className="theme-option-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
