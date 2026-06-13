import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MediaItem, ShareConfig, SortOption, ViewMode, FilterType } from '@/types';

interface AppState {
  // Media
  items: MediaItem[];
  setItems: (items: MediaItem[]) => void;
  currentPath: string;
  setCurrentPath: (path: string) => void;

  // UI State
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  filterType: FilterType;
  setFilterType: (type: FilterType) => void;

  // Overlay
  activeItem: MediaItem | null;
  setActiveItem: (item: MediaItem | null) => void;

  // Management Mode
  isManageMode: boolean;
  toggleManageMode: () => void;
  selectedItems: string[];
  toggleSelectItem: (url: string) => void;
  clearSelection: () => void;

  // Sharing
  shares: ShareConfig[];
  setShares: (shares: ShareConfig[]) => void;
  addShare: (share: ShareConfig) => void;
  removeShare: (id: string) => void;
  getShareById: (id: string) => ShareConfig | undefined;
  incrementShareViews: (id: string) => void;

  // Toast notifications
  toasts: { id: string; message: string; type: 'success' | 'error' | 'info' }[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // Volume
  volume: number;
  setVolume: (vol: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Media
      items: [],
      setItems: (items) => set({ items }),
      currentPath: '',
      setCurrentPath: (path) => set({ currentPath: path }),

      // UI State
      isLoading: true,
      setLoading: (loading) => set({ isLoading: loading }),
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      sortOption: 'date-desc',
      setSortOption: (option) => set({ sortOption: option }),
      viewMode: 'grid',
      setViewMode: (mode) => set({ viewMode: mode }),
      filterType: 'all',
      setFilterType: (type) => set({ filterType: type }),

      // Overlay
      activeItem: null,
      setActiveItem: (item) => set({ activeItem: item }),

      // Management Mode
      isManageMode: false,
      toggleManageMode: () => set((state) => ({ isManageMode: !state.isManageMode, selectedItems: [] })),
      selectedItems: [],
      toggleSelectItem: (url) => set((state) => ({
        selectedItems: state.selectedItems.includes(url)
          ? state.selectedItems.filter((u) => u !== url)
          : [...state.selectedItems, url]
      })),
      clearSelection: () => set({ selectedItems: [] }),

      // Sharing
      shares: [],
      setShares: (shares) => set({ shares }),
      addShare: (share) => set((state) => ({ shares: [...state.shares, share] })),
      removeShare: (id) => set((state) => ({ shares: state.shares.filter((s) => s.id !== id) })),
      getShareById: (id) => get().shares.find((s) => s.id === id),
      incrementShareViews: (id) => set((state) => ({
        shares: state.shares.map((s) => s.id === id ? { ...s, views: s.views + 1 } : s)
      })),

      // Toasts
      toasts: [],
      addToast: (message, type = 'info') => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
        setTimeout(() => get().removeToast(id), 4000);
      },
      removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

      // Volume
      volume: 1,
      setVolume: (vol) => set({ volume: vol }),
      isMuted: false,
      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
    }),
    {
      name: 'scorpion-watch-storage',
      partialize: (state) => ({
        shares: state.shares,
        volume: state.volume,
        isMuted: state.isMuted,
        viewMode: state.viewMode,
        sortOption: state.sortOption,
      }),
    }
  )
);
