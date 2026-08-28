import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Folder,
  Film,
  Image,
  Trash2,
  FolderInput,
  Check,
  Share2,
  Play,
  Download
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useMediaMetadata } from '@/hooks/useMediaMetadata';
import { cn } from '@/utils/cn';
import type { MediaItem } from '@/types';
import { formatDistanceToNow } from 'date-fns';

interface MediaCardProps {
  item: MediaItem;
  index: number;
  onOpen: (item: MediaItem) => void;
  onDelete: (item: MediaItem) => void;
  onMove: (item: MediaItem) => void;
  onShare: (item: MediaItem) => void;
  onDownload: (item: MediaItem) => void;
}

export const MediaCard = memo(function MediaCard({
  item,
  index,
  onOpen,
  onDelete,
  onMove,
  onShare,
  onDownload
}: MediaCardProps) {
  const { isManageMode, selectedItems, toggleSelectItem, viewMode, addToast } = useStore();
  const { metadata, isLoading } = useMediaMetadata(item.url, item.type);
  const [isHovered, setIsHovered] = useState(false);

  const isSelected = selectedItems.includes(item.url);
  const isFolder = item.type === 'folder';

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const handleClick = () => {
    if (isManageMode) {
      toggleSelectItem(item.url);
    } else {
      addToast('Demo Mode: Viewing and playing media is disabled.', 'error');
    }
  };

  const typeIcon = {
    folder: <Folder className="w-5 h-5" />,
    video: <Film className="w-5 h-5" />,
    image: <Image className="w-5 h-5" />,
  }[item.type];

  const typeColor = {
    folder: 'bg-amber-500',
    video: 'bg-blue-500',
    image: 'bg-emerald-500',
  }[item.type];

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.02 }}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "group flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all",
          "bg-dark-900/50 hover:bg-dark-800/80 border border-transparent",
          isSelected && "border-primary-500 bg-primary-500/10",
          isHovered && !isSelected && "border-dark-700"
        )}
      >
        {/* Checkbox / Thumbnail */}
        <div className="relative w-16 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-dark-800">
          {isManageMode && (
            <div className={cn(
              "absolute inset-0 z-10 flex items-center justify-center transition-all",
              isSelected ? "bg-primary-500" : "bg-dark-900/80"
            )}>
              {isSelected && <Check className="w-5 h-5 text-white" />}
            </div>
          )}
          {isFolder ? (
            <div className="w-full h-full flex items-center justify-center bg-amber-500/20">
              <Folder className="w-6 h-6 text-amber-500" />
            </div>
          ) : isLoading ? (
            <div className="w-full h-full skeleton" />
          ) : (
            <img
              src={metadata?.thumbnail || ''}
              alt=""
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate">{item.name}</h3>
          <div className="flex items-center gap-3 text-xs text-dark-400 mt-0.5">
            <span className={cn("flex items-center gap-1 px-1.5 py-0.5 rounded text-white", typeColor)}>
              {typeIcon}
              {item.type}
            </span>
            {!isFolder && <span>{formatSize(item.size)}</span>}
            <span>{formatDistanceToNow(item.modified * 1000, { addSuffix: true })}</span>
            {item.type === 'video' && metadata?.duration && (
              <span>{metadata.duration}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        {(isHovered || isManageMode) && !isFolder && (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Downloading is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-700 hover:bg-white hover:text-dark-900 transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Sharing is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-700 hover:bg-primary-500 transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Moving is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-700 hover:bg-emerald-500 transition-colors"
              title="Move"
            >
              <FolderInput className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Deleting is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-700 hover:bg-red-500 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>
    );
  }

  // Grid View
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.02 }}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300",
        "bg-dark-900 border-2 border-transparent",
        isSelected && "border-primary-500 ring-4 ring-primary-500/20",
        isHovered && !isSelected && "border-dark-700 transform-gpu -translate-y-1 shadow-2xl shadow-black/50"
      )}
    >
      {/* Thumbnail */}
      <div className="aspect-video relative bg-dark-800 overflow-hidden">
        {isFolder ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-500/20 to-orange-600/20">
            <Folder className="w-16 h-16 text-amber-500" />
          </div>
        ) : isLoading ? (
          <div className="absolute inset-0 skeleton" />
        ) : (
          <>
            <img
              src={metadata?.thumbnail || ''}
              alt=""
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            {/* Hover Overlay with Play Button */}
            {item.type === 'video' && isHovered && !isManageMode && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/40 flex items-center justify-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary-500 flex items-center justify-center shadow-2xl">
                  <Play className="w-8 h-8 text-white ml-1" fill="currentColor" />
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* Selection Overlay */}
        {isManageMode && (
          <div className={cn(
            "absolute inset-0 flex items-center justify-center transition-all",
            isSelected ? "bg-primary-500/30" : "bg-black/20"
          )}>
            <div className={cn(
              "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all",
              isSelected ? "bg-primary-500 border-primary-500" : "border-white/50"
            )}>
              {isSelected && <Check className="w-5 h-5 text-white" />}
            </div>
          </div>
        )}

        {/* Type Badge */}
        <div className={cn(
          "absolute top-2 left-2 px-2 py-1 rounded-lg text-xs font-bold uppercase flex items-center gap-1",
          typeColor, "text-white shadow-lg"
        )}>
          {typeIcon}
          {item.type}
        </div>

        {/* Duration Badge */}
        {item.type === 'video' && metadata?.duration && (
          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/80 text-xs font-medium font-mono">
            {metadata.duration}
          </div>
        )}

        {/* Action Buttons */}
        {(isHovered || isManageMode) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-2 right-2 flex flex-col gap-1"
          >
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Downloading is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-900/90 hover:bg-white hover:text-dark-900 backdrop-blur-sm transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Sharing is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-900/90 hover:bg-primary-500 backdrop-blur-sm transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Moving is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-900/90 hover:bg-emerald-500 backdrop-blur-sm transition-colors"
              title="Move"
            >
              <FolderInput className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); addToast('Demo Mode: Deleting is disabled.', 'error'); }}
              className="p-2 rounded-lg bg-dark-900/90 hover:bg-red-500 backdrop-blur-sm transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-medium text-sm truncate mb-1">{item.name}</h3>
        <div className="flex items-center justify-between text-xs text-dark-400">
          <span>{formatDistanceToNow(item.modified * 1000, { addSuffix: true })}</span>
          {!isFolder && <span>{formatSize(item.size)}</span>}
        </div>
      </div>
    </motion.div>
  );
});
