import { useEffect, useCallback } from 'react';
import { useStore } from '@/store/useStore';

export function useKeyboardShortcuts() {
  const { activeItem, setActiveItem, toggleManageMode, toggleMute } = useStore();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if typing in an input
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }

    switch (e.key) {
      case 'Escape':
        if (activeItem) {
          setActiveItem(null);
        }
        break;
      case 'm':
        if (!activeItem) {
          toggleManageMode();
        } else {
          toggleMute();
        }
        break;
      case '/':
        e.preventDefault();
        const searchInput = document.querySelector<HTMLInputElement>('[data-search-input]');
        searchInput?.focus();
        break;
    }
  }, [activeItem, setActiveItem, toggleManageMode, toggleMute]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
