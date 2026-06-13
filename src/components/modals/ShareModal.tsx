import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Link2, Copy, Check, Clock, Lock } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useApi } from '@/hooks/useApi';
import type { MediaItem, ShareConfig } from '@/types';

interface ShareModalProps {
  isOpen: boolean;
  item: MediaItem | null;
  onClose: () => void;
}

export function ShareModal({ isOpen, item, onClose }: ShareModalProps) {
  const { addShare, addToast } = useStore();
  const { saveShare } = useApi();

  const [expiryOption, setExpiryOption] = useState<'never' | '1h' | '24h' | '7d' | '30d'>('never');
  const [password, setPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generateShareId = () => {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  };

  const getExpiryTime = (): number | null => {
    const now = Date.now();
    switch (expiryOption) {
      case '1h': return now + 60 * 60 * 1000;
      case '24h': return now + 24 * 60 * 60 * 1000;
      case '7d': return now + 7 * 24 * 60 * 60 * 1000;
      case '30d': return now + 30 * 24 * 60 * 60 * 1000;
      default: return null;
    }
  };

  const handleCreateShare = () => {
    if (!item) return;

    const shareId = generateShareId();
    const share: ShareConfig = {
      id: shareId,
      path: item.url,
      name: item.name,
      type: item.type as 'video' | 'image' | 'folder',
      expiresAt: getExpiryTime(),
      password: usePassword && password ? password : null,
      createdAt: Date.now(),
      views: 0,
    };

    addShare(share);
    saveShare(share);

    const baseUrl = window.location.origin;
    const link = `${baseUrl}/s/${shareId}`;
    setShareLink(link);
    addToast('Share link created!', 'success');
  };

  const handleCopy = async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      addToast('Link copied to clipboard!', 'success');
    } catch {
      addToast('Failed to copy link', 'error');
    }
  };

  const handleClose = () => {
    setShareLink(null);
    setPassword('');
    setUsePassword(false);
    setExpiryOption('never');
    setCopied(false);
    onClose();
  };

  const expiryOptions = [
    { value: 'never', label: 'Never expires' },
    { value: '1h', label: '1 hour' },
    { value: '24h', label: '24 hours' },
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
  ] as const;

  return (
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={handleClose}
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
                <div className="p-2 rounded-xl bg-primary-500/20">
                  <Link2 className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Share Media</h2>
                  <p className="text-sm text-dark-400 truncate max-w-[200px]">{item.name}</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              {!shareLink ? (
                <>
                  {/* Expiry Option */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-dark-400 mb-2">
                      <Clock className="w-4 h-4" />
                      Link Expiration
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {expiryOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setExpiryOption(opt.value)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${expiryOption === opt.value
                              ? 'bg-primary-500 text-white'
                              : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                            }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Password Protection */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-dark-400 mb-2">
                      <Lock className="w-4 h-4" />
                      Password Protection
                    </label>
                    <div className="flex items-center gap-3 mb-2">
                      <button
                        onClick={() => setUsePassword(false)}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!usePassword
                            ? 'bg-primary-500 text-white'
                            : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                          }`}
                      >
                        No Password
                      </button>
                      <button
                        onClick={() => setUsePassword(true)}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${usePassword
                            ? 'bg-primary-500 text-white'
                            : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                          }`}
                      >
                        Add Password
                      </button>
                    </div>
                    {usePassword && (
                      <input
                        type="text"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password..."
                        className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-xl text-white placeholder:text-dark-500 focus:outline-none focus:border-primary-500 transition-all"
                      />
                    )}
                  </div>

                  <button
                    onClick={handleCreateShare}
                    className="w-full px-4 py-3 bg-primary-500 hover:bg-primary-600 rounded-xl font-medium transition-colors"
                  >
                    Generate Share Link
                  </button>
                </>
              ) : (
                <>
                  {/* Share Link Generated */}
                  <div className="text-center py-4">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                      <Check className="w-8 h-8 text-green-500" />
                    </div>
                    <p className="text-lg font-semibold mb-2">Link Created!</p>
                    <p className="text-sm text-dark-400">Share this link with anyone</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={shareLink}
                      readOnly
                      className="flex-1 px-4 py-3 bg-dark-800 border border-dark-700 rounded-xl text-white text-sm font-mono"
                    />
                    <button
                      onClick={handleCopy}
                      className={`p-3 rounded-xl transition-colors ${copied
                          ? 'bg-green-500 text-white'
                          : 'bg-primary-500 hover:bg-primary-600 text-white'
                        }`}
                    >
                      {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-dark-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {expiryOption === 'never' ? 'Never expires' : `Expires in ${expiryOption}`}
                    </span>
                    {usePassword && password && (
                      <span className="flex items-center gap-1">
                        <Lock className="w-4 h-4" />
                        Password protected
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleClose}
                    className="w-full px-4 py-3 bg-dark-800 hover:bg-dark-700 rounded-xl font-medium transition-colors"
                  >
                    Done
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
