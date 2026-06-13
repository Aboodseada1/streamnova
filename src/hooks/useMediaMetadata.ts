import { useState, useEffect, useCallback, useRef } from 'react';

interface MediaMetadata {
  thumbnail: string;
  duration: string;
}

const metadataCache = new Map<string, MediaMetadata>();

export function useMediaMetadata(url: string, type: 'video' | 'image' | 'folder') {
  const [metadata, setMetadata] = useState<MediaMetadata | null>(() => metadataCache.get(url) || null);
  const [isLoading, setIsLoading] = useState(!metadataCache.has(url));
  const abortRef = useRef(false);

  const formatTime = useCallback((seconds: number): string => {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    if (type === 'folder' || metadataCache.has(url)) {
      setIsLoading(false);
      return;
    }

    abortRef.current = false;

    const loadMetadata = async () => {
      if (type === 'image') {
        const data: MediaMetadata = { thumbnail: '/' + url, duration: '' };
        metadataCache.set(url, data);
        if (!abortRef.current) {
          setMetadata(data);
          setIsLoading(false);
        }
        return;
      }

      // Video thumbnail extraction
      try {
        const video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.preload = 'metadata';
        video.muted = true;
        video.playsInline = true;

        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve();
          video.onerror = () => reject(new Error('Video load failed'));
          video.src = '/stream/' + url;
        });

        if (abortRef.current) return;

        const duration = formatTime(video.duration);
        
        // Seek to a random position for thumbnail
        const seekTime = Math.min((Math.random() * 0.6 + 0.2) * video.duration, video.duration - 1);
        video.currentTime = seekTime;

        await new Promise<void>((resolve) => {
          video.onseeked = () => resolve();
        });

        if (abortRef.current) return;

        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 180;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const thumbnail = canvas.toDataURL('image/jpeg', 0.7);
        const data: MediaMetadata = { thumbnail, duration };
        
        metadataCache.set(url, data);
        if (!abortRef.current) {
          setMetadata(data);
          setIsLoading(false);
        }
      } catch (error) {
        if (!abortRef.current) {
          setMetadata({ thumbnail: '', duration: '' });
          setIsLoading(false);
        }
      }
    };

    loadMetadata();

    return () => {
      abortRef.current = true;
    };
  }, [url, type, formatTime]);

  return { metadata, isLoading };
}
