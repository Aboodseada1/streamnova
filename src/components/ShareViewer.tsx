import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  AlertTriangle,
  Eye,
  Clock,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  RotateCw,
  ChevronLeft,
  Download
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ShareConfig } from '@/types';
import { formatDistanceToNow } from 'date-fns';

interface ShareViewerProps {
  shareId: string;
  onBack: () => void;
}

export function ShareViewer({ shareId, onBack }: ShareViewerProps) {
  const { getShareById, incrementShareViews } = useStore();
  const [share, setShare] = useState<ShareConfig | null | undefined>(undefined);
  const [password, setPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Video state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const foundShare = getShareById(shareId);
    setShare(foundShare || null);

    if (foundShare) {
      // Check if expired
      if (foundShare.expiresAt && foundShare.expiresAt < Date.now()) {
        setError('This share link has expired');
        return;
      }

      // Check if password protected
      if (!foundShare.password) {
        setIsUnlocked(true);
        incrementShareViews(shareId);
      }
    }
  }, [shareId, getShareById, incrementShareViews]);

  const handleUnlock = () => {
    if (!share) return;
    if (password === share.password) {
      setIsUnlocked(true);
      incrementShareViews(shareId);
      setError(null);
    } else {
      setError('Incorrect password');
    }
  };

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = window.setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + seconds));
  };

  // Loading state
  if (share === undefined) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-dark-700 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-dark-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Not found
  if (share === null) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Share Not Found</h1>
          <p className="text-dark-400 mb-6">
            This share link doesn't exist or has been removed.
          </p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-primary-500 hover:bg-primary-600 rounded-xl font-medium transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // Expired
  if (error === 'This share link has expired') {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-amber-500/20 flex items-center justify-center">
            <Clock className="w-10 h-10 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Link Expired</h1>
          <p className="text-dark-400 mb-6">
            This share link has expired and is no longer available.
          </p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-primary-500 hover:bg-primary-600 rounded-xl font-medium transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // Password prompt
  if (!isUnlocked && share.password) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-dark-900 border border-dark-700 rounded-2xl p-6"
        >
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-500/20 flex items-center justify-center">
              <Lock className="w-8 h-8 text-primary-500" />
            </div>
            <h1 className="text-xl font-bold mb-1">Password Protected</h1>
            <p className="text-dark-400 text-sm">{share.name}</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleUnlock(); }} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password..."
              autoFocus
              className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-xl text-white placeholder:text-dark-500 focus:outline-none focus:border-primary-500 transition-all"
            />
            {error && (
              <p className="text-red-500 text-sm text-center">{error}</p>
            )}
            <button
              type="submit"
              className="w-full px-4 py-3 bg-primary-500 hover:bg-primary-600 rounded-xl font-medium transition-colors"
            >
              Unlock
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Media viewer
  return (
    <div className="min-h-screen bg-dark-950 flex flex-col">
      {/* Header */}
      <header className="p-4 flex items-center gap-4 border-b border-dark-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="font-medium hidden sm:inline">Back</span>
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold truncate">{share.name}</h1>
          <div className="flex items-center gap-3 text-xs text-dark-400">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {share.views} views
            </span>
            <span>
              Shared {formatDistanceToNow(share.createdAt, { addSuffix: true })}
            </span>
          </div>
        </div>
        <button
          onClick={() => {
            const link = document.createElement('a');
            link.href = share.type === 'video' ? `/stream/${share.path}` : `/${share.path}`;
            link.download = share.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 transition-colors"
          title="Download File"
        >
          <Download className="w-5 h-5" />
          <span className="font-medium hidden sm:inline">Download</span>
        </button>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        {share.type === 'video' ? (
          <div
            className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden"
            onMouseMove={showControlsTemporarily}
            onTouchStart={showControlsTemporarily}
          >
            <video
              ref={videoRef}
              src={'/stream/' + share.path}
              className="w-full h-full"
              playsInline
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => { setIsPlaying(false); setShowControls(true); }}
              onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
              onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
            />

            {/* Play overlay */}
            {!isPlaying && showControls && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={togglePlay}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-primary-500/90 flex items-center justify-center"
              >
                <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
              </motion.button>
            )}

            {/* Controls */}
            {showControls && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent"
              >
                {/* Progress */}
                <div
                  className="h-1 bg-white/20 rounded-full mb-4 cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const percent = (e.clientX - rect.left) / rect.width;
                    if (videoRef.current) videoRef.current.currentTime = percent * duration;
                  }}
                >
                  <div
                    className="h-full bg-primary-500 rounded-full"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button onClick={togglePlay} className="p-2 hover:bg-white/10 rounded-lg">
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" fill="currentColor" />}
                    </button>
                    <button onClick={() => skip(-10)} className="p-2 hover:bg-white/10 rounded-lg">
                      <RotateCcw className="w-5 h-5" />
                    </button>
                    <button onClick={() => skip(10)} className="p-2 hover:bg-white/10 rounded-lg">
                      <RotateCw className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-2 hover:bg-white/10 rounded-lg"
                      >
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={isMuted ? 0 : volume}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setVolume(val);
                          if (videoRef.current) videoRef.current.volume = val;
                          if (isMuted && val > 0) setIsMuted(false);
                        }}
                        className="w-20"
                      />
                    </div>
                    <span className="text-sm font-mono ml-2">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const video = videoRef.current;
                      if (!video) return;
                      if (video.requestFullscreen) {
                        video.requestFullscreen();
                      } else if ((video as any).webkitEnterFullscreen) {
                        (video as any).webkitEnterFullscreen();
                      }
                    }}
                    className="p-2 hover:bg-white/10 rounded-lg"
                  >
                    <Maximize className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="max-w-5xl">
            <img
              src={'/' + share.path}
              alt={share.name}
              className="max-w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        )}
      </div>
    </div>
  );
}
