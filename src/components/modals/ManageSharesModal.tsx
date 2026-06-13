import { motion, AnimatePresence } from 'framer-motion';
import { X, Link2, Trash2, Copy, ExternalLink, Clock, Lock, Eye, Film, Image, Folder } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatDistanceToNow } from 'date-fns';

interface ManageSharesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ManageSharesModal({ isOpen, onClose }: ManageSharesModalProps) {
  const { shares, removeShare, addToast } = useStore();

  const handleCopy = async (shareId: string) => {
    const link = `${window.location.origin}/s/${shareId}`;
    try {
      await navigator.clipboard.writeText(link);
      addToast('Link copied to clipboard!', 'success');
    } catch {
      addToast('Failed to copy link', 'error');
    }
  };

  const handleDelete = (shareId: string) => {
    removeShare(shareId);
    addToast('Share link deleted', 'success');
  };

  const isExpired = (share: { expiresAt: number | null }) => {
    return share.expiresAt !== null && share.expiresAt < Date.now();
  };

  const typeIcons = {
    video: <Film className="w-4 h-4" />,
    image: <Image className="w-4 h-4" />,
    folder: <Folder className="w-4 h-4" />,
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="w-full max-w-2xl bg-dark-900 border border-dark-700 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-dark-700">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary-500/20">
                  <Link2 className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Manage Shares</h2>
                  <p className="text-sm text-dark-400">{shares.length} active share links</p>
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
            <div className="max-h-[60vh] overflow-y-auto">
              {shares.length === 0 ? (
                <div className="text-center py-12 text-dark-400">
                  <Link2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No share links yet</p>
                  <p className="text-sm">Share media to create links</p>
                </div>
              ) : (
                <div className="divide-y divide-dark-800">
                  {shares.map((share) => {
                    const expired = isExpired(share);
                    return (
                      <div
                        key={share.id}
                        className={`p-4 hover:bg-dark-800/50 transition-colors ${expired ? 'opacity-50' : ''}`}
                      >
                        <div className="flex items-start gap-4">
                          {/* Type Icon */}
                          <div className={`p-2 rounded-lg ${
                            share.type === 'video' ? 'bg-blue-500/20 text-blue-500' :
                            share.type === 'image' ? 'bg-green-500/20 text-green-500' :
                            'bg-amber-500/20 text-amber-500'
                          }`}>
                            {typeIcons[share.type]}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium truncate">{share.name}</h3>
                            <p className="text-sm text-dark-400 font-mono truncate">/s/{share.id}</p>
                            
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-dark-500">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {share.views} views
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {share.expiresAt 
                                  ? expired 
                                    ? 'Expired' 
                                    : `Expires ${formatDistanceToNow(share.expiresAt, { addSuffix: true })}`
                                  : 'Never expires'}
                              </span>
                              {share.password && (
                                <span className="flex items-center gap-1">
                                  <Lock className="w-3 h-3" />
                                  Password
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopy(share.id)}
                              className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
                              title="Copy Link"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <a
                              href={`/s/${share.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
                              title="Open Link"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => handleDelete(share.id)}
                              className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-dark-700">
              <button
                onClick={onClose}
                className="w-full px-4 py-3 bg-dark-800 hover:bg-dark-700 rounded-xl font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
