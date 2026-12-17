'use client';
import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Btn } from './ui';
const key = 'gobime.theme';
function subscribe(callback: () => void) {
  const storage = () => {
    try {
      document.documentElement.classList.toggle(
        'dark',
        localStorage.getItem(key) === 'dark',
      );
    } catch {}
    callback();
  };
  window.addEventListener('storage', storage);
  window.addEventListener('gobime-theme', callback);
  return () => {
    window.removeEventListener('storage', storage);
    window.removeEventListener('gobime-theme', callback);
  };
}
const snapshot = () =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => 'light');
  return (
    <Btn
      small
      className="theme-toggle"
      aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
      title={
        theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'
      }
      onClick={() => {
        const next = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.classList.toggle('dark', next === 'dark');
        try {
          localStorage.setItem(key, next);
        } catch {}
        window.dispatchEvent(new Event('gobime-theme'));
      }}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      <span>{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
    </Btn>
  );
}
