import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Grid3X3,
  List,
  FolderPlus,
  Settings2,
  SlidersHorizontal,
  X,
  Film,
  Image,
  Folder,
  ArrowDownAZ,
  ArrowUpAZ,
  Calendar,
  HardDrive,
  Link2,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/utils/cn';
import type { SortOption, FilterType } from '@/types';

interface HeaderProps {
  onNewFolder: () => void;
  onManageShares: () => void;
  onUpload?: () => void;
  isAdmin?: boolean;
}

export function Header({ onNewFolder, onManageShares }: HeaderProps) {
  // Note: onUpload and isAdmin are available but currently handled by the FAB in App.tsx
  const {
    isManageMode,
    toggleManageMode,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    sortOption,
    setSortOption,
    filterType,
    setFilterType,
    currentPath,
    setCurrentPath
  } = useStore();

  const [time, setTime] = useState(new Date());
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const sortOptions: { value: SortOption; label: string; icon: React.ReactNode }[] = [
    { value: 'date-desc', label: 'Newest First', icon: <Calendar className="w-4 h-4" /> },
    { value: 'date-asc', label: 'Oldest First', icon: <Calendar className="w-4 h-4" /> },
    { value: 'name-asc', label: 'Name A-Z', icon: <ArrowDownAZ className="w-4 h-4" /> },
    { value: 'name-desc', label: 'Name Z-A', icon: <ArrowUpAZ className="w-4 h-4" /> },
    { value: 'size-desc', label: 'Largest First', icon: <HardDrive className="w-4 h-4" /> },
    { value: 'size-asc', label: 'Smallest First', icon: <HardDrive className="w-4 h-4" /> },
  ];

  const filterOptions: { value: FilterType; label: string; icon: React.ReactNode }[] = [
    { value: 'all', label: 'All', icon: <Grid3X3 className="w-4 h-4" /> },
    { value: 'video', label: 'Videos', icon: <Film className="w-4 h-4" /> },
    { value: 'image', label: 'Images', icon: <Image className="w-4 h-4" /> },
    { value: 'folder', label: 'Folders', icon: <Folder className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/5">
      <div className="px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg glow-primary">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold tracking-tight">
              STREAM<span className="text-primary-500">NOVA</span>
            </h1>
          </div>
        </div>

        {/* Breadcrumbs / Back button */}
        {currentPath && (
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => {
                const parts = currentPath.split('/');
                parts.pop();
                setCurrentPath(parts.length > 1 ? parts.join('/') : '');
              }}
              className="p-2 rounded-lg bg-dark-800 hover:bg-dark-700 transition-colors"
              title="Go Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1 overflow-x-auto max-w-[200px] no-scrollbar whitespace-nowrap">
              <button
                onClick={() => setCurrentPath('')}
                className="text-dark-400 hover:text-white"
              >
                Home
              </button>
              {currentPath.replace(/^files\//, '').split('/').map((part, i, arr) => (
                <div key={i} className="flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 text-dark-600" />
                  <button
                    onClick={() => {
                      const newParts = ['files', ...arr.slice(0, i + 1)];
                      setCurrentPath(newParts.join('/'));
                    }}
                    className={cn(
                      "transition-colors",
                      i === arr.length - 1 ? "text-primary-500 font-medium" : "text-dark-400 hover:text-white"
                    )}
                  >
                    {part}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              data-search-input
              placeholder="Search media... (Press /)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-10 bg-dark-800/50 border border-dark-700 rounded-xl text-sm placeholder:text-dark-500 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="hidden md:flex items-center bg-dark-800/50 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                "p-2 rounded-md transition-all",
                viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-dark-400 hover:text-white'
              )}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "p-2 rounded-md transition-all",
                viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-dark-400 hover:text-white'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Filter/Sort Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-2.5 rounded-xl transition-all",
              showFilters ? 'bg-primary-500 text-white' : 'bg-dark-800/50 text-dark-400 hover:text-white hover:bg-dark-700/50'
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {/* Shares */}
          <button
            onClick={onManageShares}
            className="p-2.5 rounded-xl bg-dark-800/50 text-dark-400 hover:text-white hover:bg-dark-700/50 transition-all"
            title="Manage Shares"
          >
            <Link2 className="w-4 h-4" />
          </button>

          {/* New Folder */}
          <button
            onClick={onNewFolder}
            className="p-2.5 rounded-xl bg-dark-800/50 text-dark-400 hover:text-white hover:bg-dark-700/50 transition-all"
            title="New Folder"
          >
            <FolderPlus className="w-4 h-4" />
          </button>

          {/* Manage Mode */}
          <button
            onClick={toggleManageMode}
            className={cn(
              "p-2.5 rounded-xl transition-all",
              isManageMode ? 'bg-primary-500 text-white glow-primary' : 'bg-dark-800/50 text-dark-400 hover:text-white hover:bg-dark-700/50'
            )}
            title="Manage Files (M)"
          >
            <Settings2 className="w-4 h-4" />
          </button>

          {/* Clock */}
          <div className="hidden lg:block ml-2 px-3 py-1.5 bg-dark-800/50 rounded-lg font-mono text-sm text-dark-300">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-white/5 px-4 md:px-6 py-4"
        >
          <div className="flex flex-wrap gap-6">
            {/* Filter by Type */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Filter</label>
              <div className="flex flex-wrap gap-2">
                {filterOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setFilterType(option.value)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all",
                      filterType === option.value
                        ? 'bg-primary-500 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    )}
                  >
                    {option.icon}
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Sort By</label>
              <div className="flex flex-wrap gap-2">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setSortOption(option.value)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all",
                      sortOption === option.value
                        ? 'bg-primary-500 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    )}
                  >
                    {option.icon}
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </header>
  );
}
