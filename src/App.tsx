import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload } from 'lucide-react';
import { Header } from '@/components/Header';
import { MediaGrid } from '@/components/MediaGrid';
import { VideoPlayer } from '@/components/VideoPlayer';
import { ImageViewer } from '@/components/ImageViewer';
import { Toasts } from '@/components/Toasts';
import { ShareViewer } from '@/components/ShareViewer';
import { CreateFolderModal } from '@/components/modals/CreateFolderModal';
import { MoveItemModal } from '@/components/modals/MoveItemModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { ManageSharesModal } from '@/components/modals/ManageSharesModal';
import { UploadModal } from '@/components/modals/UploadModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { useApi } from '@/hooks/useApi';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useStore } from '@/store/useStore';
import type { MediaItem } from '@/types';

// Admin detection: Use URL param ?admin=scorpion2024 to enable admin mode
// This sets a cookie so you don't need to add it every time
const ADMIN_SECRET = 'your_admin_secret_here';
const ADMIN_COOKIE_NAME = 'streamnova_admin';

function getIsAdmin(): boolean {
  // Check URL param first
  const urlParams = new URLSearchParams(window.location.search);
  const adminParam = urlParams.get('admin');

  if (adminParam === ADMIN_SECRET) {
    // Set cookie for 30 days
    document.cookie = `${ADMIN_COOKIE_NAME}=true; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Strict`;
    // Clean URL
    window.history.replaceState({}, '', window.location.pathname);
    return true;
  }

  // Check cookie
  return document.cookie.split(';').some(c => c.trim().startsWith(`${ADMIN_COOKIE_NAME}=true`));
}

export function App() {
  const { fetchLibrary, deleteItem, createFolder, moveItem, fetchShares } = useApi();
  const { activeItem, setActiveItem, addToast, currentPath, setCurrentPath } = useStore();

  const [isAdmin, setIsAdmin] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<{ type: 'home' | 'share'; shareId?: string }>({ type: 'home' });

  // Drag & Drop
  const [isDragging, setIsDragging] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addToast('Demo Mode: Uploading is disabled.', 'error');
    }
  }, [addToast]);

  // Modals
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showManageShares, setShowManageShares] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [moveItem_, setMoveItem] = useState<MediaItem | null>(null);
  const [shareItem, setShareItem] = useState<MediaItem | null>(null);
  const [deleteItem_, setDeleteItem] = useState<MediaItem | null>(null);

  // Check admin status and route on mount
  useEffect(() => {
    const admin = getIsAdmin();
    setIsAdmin(admin);

    // Parse route
    const path = window.location.pathname;
    const shareMatch = path.match(/^\/s\/([a-zA-Z0-9]+)$/);

    if (shareMatch) {
      setCurrentRoute({ type: 'share', shareId: shareMatch[1] });
      fetchShares();
    } else {
      setCurrentRoute({ type: 'home' });
      fetchLibrary();
      fetchShares();
    }
  }, [fetchLibrary, fetchShares]);

  // Handle popstate for back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const shareMatch = path.match(/^\/s\/([a-zA-Z0-9]+)$/);

      if (shareMatch) {
        setCurrentRoute({ type: 'share', shareId: shareMatch[1] });
        setActiveItem(null);
      } else {
        setCurrentRoute({ type: 'home' });
        setActiveItem(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setActiveItem]);

  // Keyboard shortcuts
  useKeyboardShortcuts();

  // Handlers
  const handleOpenItem = useCallback((item: MediaItem) => {
    if (item.type === 'folder') {
      setCurrentPath(item.url);
    } else {
      setActiveItem(item);
    }
  }, [setActiveItem, setCurrentPath]);

  const handleCloseViewer = useCallback(() => {
    setActiveItem(null);
  }, [setActiveItem]);

  const handleDelete = useCallback(async () => {
    if (!deleteItem_) return;
    await deleteItem(deleteItem_.url);
    setDeleteItem(null);
  }, [deleteItem_, deleteItem]);

  const handleCreateFolder = useCallback(async (name: string) => {
    await createFolder(currentPath, name);
  }, [createFolder, currentPath]);

  const handleMove = useCallback(async (source: string, dest: string) => {
    await moveItem(source, dest);
    setMoveItem(null);
  }, [moveItem]);

  const handleUploadComplete = useCallback(() => {
    fetchLibrary();
    addToast('Upload complete!', 'success');
  }, [fetchLibrary, addToast]);

  const handleDownload = useCallback((item: MediaItem) => {
    const link = document.createElement('a');
    link.href = `/${item.url}`;
    link.download = item.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast(`Downloading ${item.name}...`, 'info');
  }, [addToast]);

  const goHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setCurrentRoute({ type: 'home' });
    fetchLibrary();
  }, [fetchLibrary]);

  // Share page
  if (currentRoute.type === 'share' && currentRoute.shareId) {
    return (
      <>
        <ShareViewer shareId={currentRoute.shareId} onBack={goHome} />
        <Toasts />
      </>
    );
  }

  // Main app
  return (
    <div
      className="h-screen flex flex-col bg-dark-950 overflow-hidden relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-primary-500/10 backdrop-blur-md flex items-center justify-center pointer-events-none"
          >
            <div className="flex flex-col items-center gap-6 bg-dark-900/90 p-16 rounded-[2.5rem] border-2 border-primary-500 border-dashed shadow-2xl scale-110">
              <div className="w-24 h-24 rounded-3xl bg-primary-500 flex items-center justify-center shadow-lg glow-primary">
                <Upload className="w-12 h-12 text-white" />
              </div>
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">Drop to Upload</h2>
                <p className="text-dark-400">
                  Uploading to <span className="text-primary-400 font-medium">/{currentPath.replace(/^files\//, '') || 'Home'}</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Header */}
      <Header
        onNewFolder={() => setShowCreateFolder(true)}
        onManageShares={() => setShowManageShares(true)}
      />

      {/* Upload FAB */}
      <button
        onClick={() => addToast('Demo Mode: Uploading is disabled.', 'error')}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-primary-500 hover:bg-primary-600 shadow-2xl glow-primary flex items-center justify-center transition-all hover:scale-110"
        title="Upload Media"
      >
        <Upload className="w-6 h-6 text-white" />
      </button>

      {/* Media Grid */}
      <MediaGrid
        onOpenItem={handleOpenItem}
        onDeleteItem={(item) => setDeleteItem(item)}
        onMoveItem={(item) => setMoveItem(item)}
        onShareItem={(item) => setShareItem(item)}
        onDownloadItem={handleDownload}
      />

      {/* Media Viewer Overlay */}
      <AnimatePresence>
        {activeItem && activeItem.type === 'video' && (
          <VideoPlayer item={activeItem} onClose={handleCloseViewer} />
        )}
        {activeItem && activeItem.type === 'image' && (
          <ImageViewer item={activeItem} onClose={handleCloseViewer} />
        )}
      </AnimatePresence>

      {/* Modals */}
      <CreateFolderModal
        isOpen={showCreateFolder}
        onClose={() => setShowCreateFolder(false)}
        onCreate={handleCreateFolder}
      />

      <MoveItemModal
        isOpen={!!moveItem_}
        item={moveItem_}
        onClose={() => setMoveItem(null)}
        onMove={handleMove}
      />

      <ShareModal
        isOpen={!!shareItem}
        item={shareItem}
        onClose={() => setShareItem(null)}
      />

      <ManageSharesModal
        isOpen={showManageShares}
        onClose={() => setShowManageShares(false)}
      />

      <UploadModal
        isOpen={showUpload}
        onClose={() => { setShowUpload(false); setDroppedFiles([]); }}
        onComplete={handleUploadComplete}
        initialFiles={droppedFiles}
      />

      <DeleteConfirmModal
        isOpen={!!deleteItem_}
        item={deleteItem_}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
      />

      {/* Toasts */}
      <Toasts />

      {/* Admin Badge */}
      {isAdmin && (
        <div className="fixed bottom-6 left-6 z-40 px-3 py-1.5 rounded-full bg-green-500/20 border border-green-500/30 text-green-500 text-xs font-medium flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Admin Mode
        </div>
      )}
    </div>
  );
}
