import { motion, AnimatePresence } from 'framer-motion';
import { X, FolderInput, Folder, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { MediaItem } from '@/types';

interface MoveItemModalProps {
  isOpen: boolean;
  item: MediaItem | null;
  onClose: () => void;
  onMove: (source: string, dest: string) => Promise<void>;
}

export function MoveItemModal({ isOpen, item, onClose, onMove }: MoveItemModalProps) {
  const { items } = useStore();

  const folders = items.filter(
    (i) => i.type === 'folder' && i.url !== item?.url
  );

  const handleMove = async (destUrl: string) => {
    if (!item) return;
    await onMove(item.url, destUrl);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-full max-w-md bg-dark-900 border border-dark-700 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-dark-700">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/20">
                  <FolderInput className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Move Item</h2>
                  <p className="text-sm text-dark-400 truncate max-w-[200px]">{item.name}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              <p className="text-sm text-dark-400 mb-4">Select destination folder:</p>
              
              <div className="max-h-[300px] overflow-y-auto space-y-2">
                {/* Root folder option */}
                <button
                  onClick={() => handleMove('files')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors text-left"
                >
                  <Folder className="w-5 h-5 text-amber-500" />
                  <span className="flex-1 font-medium">Root (Home)</span>
                  <ChevronRight className="w-4 h-4 text-dark-500" />
                </button>

                {folders.map((folder) => (
                  <button
                    key={folder.url}
                    onClick={() => handleMove(folder.url)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors text-left"
                  >
                    <Folder className="w-5 h-5 text-amber-500" />
                    <span className="flex-1 font-medium truncate">{folder.name}</span>
                    <ChevronRight className="w-4 h-4 text-dark-500" />
                  </button>
                ))}

                {folders.length === 0 && (
                  <div className="text-center py-8 text-dark-400">
                    <Folder className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No folders available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-dark-700">
              <button
                onClick={onClose}
                className="w-full px-4 py-3 bg-dark-800 hover:bg-dark-700 rounded-xl font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
