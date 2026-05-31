import { useEffect } from 'react';

interface ShortcutHandlers {
  undo: () => void;
  restart: () => void;
  toggleSound: () => void;
  escape: () => void;
}

export function useShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      const key = event.key.toLowerCase();
      if (key === 'u') handlers.undo();
      if (key === 'r') handlers.restart();
      if (key === 'm') handlers.toggleSound();
      if (key === 'escape') handlers.escape();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
