import { useCallback } from 'react';
import { useStore } from '@/store/useStore';
import type { MediaItem } from '@/types';

// API Base - change this if your API is on a different path
const API_BASE = '/api.php';

export function useApi() {
  const { setItems, setLoading, addToast } = useStore();

  const fetchLibrary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error('Failed to fetch library');
      const data: MediaItem[] = await res.json();
      setItems(data);
    } catch (error) {
      console.error('Error fetching library:', error);
      addToast('Failed to load media library', 'error');
      // Demo data for testing when API is not available
      setItems([
        { name: 'Demo Video', url: 'files/demo.mp4', type: 'video', size: 52428800, modified: Date.now() },
        { name: 'Demo Image', url: 'files/demo.jpg', type: 'image', size: 1048576, modified: Date.now() - 86400000 },
        { name: 'Movies', url: 'files/movies', type: 'folder', size: 0, modified: Date.now() - 172800000 },
      ]);
    } finally {
      setLoading(false);
    }
  }, [setItems, setLoading, addToast]);

  const deleteItem = useCallback(async (path: string) => {
    try {
      const res = await fetch(`${API_BASE}?action=delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Item deleted successfully', 'success');
        await fetchLibrary();
        return true;
      }
      throw new Error(data.error || 'Delete failed');
    } catch (error) {
      addToast('Failed to delete item', 'error');
      return false;
    }
  }, [fetchLibrary, addToast]);

  const createFolder = useCallback(async (parent: string, name: string) => {
    try {
      const res = await fetch(`${API_BASE}?action=mkdir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parent, name }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Folder created successfully', 'success');
        await fetchLibrary();
        return true;
      }
      throw new Error(data.error || 'Create folder failed');
    } catch (error) {
      addToast('Failed to create folder', 'error');
      return false;
    }
  }, [fetchLibrary, addToast]);

  const moveItem = useCallback(async (source: string, destDir: string) => {
    try {
      const res = await fetch(`${API_BASE}?action=move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, dest_dir: destDir }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Item moved successfully', 'success');
        await fetchLibrary();
        return true;
      }
      throw new Error(data.error || 'Move failed');
    } catch (error) {
      addToast('Failed to move item', 'error');
      return false;
    }
  }, [fetchLibrary, addToast]);

  const saveShare = useCallback(async (share: any) => {
    try {
      await fetch(`${API_BASE}?action=save_share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(share),
      });
    } catch (e) {
      console.error('Failed to save share', e);
    }
  }, []);

  const fetchShares = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}?action=get_shares`);
      const data = await res.json();
      useStore.getState().setShares(data);
    } catch (e) {
      console.error('Failed to fetch shares', e);
    }
  }, []);

  const deleteShare = useCallback(async (id: string) => {
    try {
      await fetch(`${API_BASE}?action=delete_share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (e) {
      console.error('Failed to delete share', e);
    }
  }, []);

  return {
    fetchLibrary,
    deleteItem,
    createFolder,
    moveItem,
    saveShare,
    fetchShares,
    deleteShare,
  };
}
