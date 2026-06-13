import { useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Film, Inbox } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { MediaCard } from './MediaCard';
import { cn } from '@/utils/cn';
import type { MediaItem } from '@/types';

interface MediaGridProps {
  onOpenItem: (item: MediaItem) => void;
  onDeleteItem: (item: MediaItem) => void;
  onMoveItem: (item: MediaItem) => void;
  onShareItem: (item: MediaItem) => void;
  onDownloadItem: (item: MediaItem) => void;
}

export function MediaGrid({ onOpenItem, onDeleteItem, onMoveItem, onShareItem, onDownloadItem }: MediaGridProps) {
  const { items, isLoading, searchQuery, sortOption, filterType, viewMode, currentPath } = useStore();

  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Filter by current path
    if (currentPath) {
      result = result.filter((item) => {
        if (!item.url.startsWith(currentPath + '/')) return false;
        const relativePath = item.url.slice(currentPath.length + 1);
        return !relativePath.includes('/');
      });
    } else {
      // Root level: show items directly under 'files/'
      result = result.filter((item) => {
        const parts = item.url.split('/');
        return parts.length === 2; // ['files', 'name']
      });
    }

    // Filter by type
    if (filterType !== 'all') {
      result = result.filter((item) => item.type === filterType);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.name.toLowerCase().includes(query) ||
        item.url.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      // Folders always first
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (a.type !== 'folder' && b.type === 'folder') return 1;

      switch (sortOption) {
        case 'date-desc':
          return b.modified - a.modified;
        case 'date-asc':
          return a.modified - b.modified;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'size-desc':
          return b.size - a.size;
        case 'size-asc':
          return a.size - b.size;
        default:
          return 0;
      }
    });

    return result;
  }, [items, searchQuery, sortOption, filterType, currentPath]);

  const stats = useMemo(() => {
    const videos = items.filter((i) => i.type === 'video').length;
    const images = items.filter((i) => i.type === 'image').length;
    const folders = items.filter((i) => i.type === 'folder').length;
    const totalSize = items.reduce((acc, i) => acc + i.size, 0);
    return { videos, images, folders, totalSize };
  }, [items]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-dark-700" />
            <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
            <Film className="absolute inset-0 m-auto w-6 h-6 text-primary-500" />
          </div>
          <p className="text-dark-400">Loading your library...</p>
        </div>
      </div>
    );
  }

  if (filteredAndSortedItems.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md mx-auto px-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-dark-800 flex items-center justify-center">
            <Inbox className="w-10 h-10 text-dark-500" />
          </div>
          <h2 className="text-xl font-semibold">No media found</h2>
          <p className="text-dark-400">
            {searchQuery
              ? `No results for "${searchQuery}". Try a different search term.`
              : "Your library is empty. Upload some media files to get started."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Stats Bar */}
      <div className="px-4 md:px-6 py-3 flex items-center gap-6 text-sm text-dark-400 border-b border-white/5">
        <span>{filteredAndSortedItems.length} items</span>
        <span>{stats.videos} videos</span>
        <span>{stats.images} images</span>
        <span>{stats.folders} folders</span>
        <span className="hidden sm:inline">
          {(stats.totalSize / (1024 * 1024 * 1024)).toFixed(2)} GB total
        </span>
      </div>

      {/* Grid/List */}
      <div className={cn(
        "p-4 md:p-6",
        viewMode === 'grid'
          ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
          : "flex flex-col gap-2"
      )}>
        <AnimatePresence mode="popLayout">
          {filteredAndSortedItems.map((item, index) => (
            <MediaCard
              key={item.url}
              item={item}
              index={index}
              onOpen={onOpenItem}
              onDelete={onDeleteItem}
              onMove={onMoveItem}
              onShare={onShareItem}
              onDownload={onDownloadItem}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
