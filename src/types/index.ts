export interface MediaItem {
  name: string;
  url: string;
  type: 'video' | 'image' | 'folder';
  size: number;
  modified: number;
  thumbnail?: string;
  duration?: string;
}

export interface ShareConfig {
  id: string;
  path: string;
  name: string;
  type: 'video' | 'image' | 'folder';
  expiresAt: number | null;
  password: string | null;
  createdAt: number;
  views: number;
}

export type SortOption = 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc' | 'size-desc' | 'size-asc';
export type ViewMode = 'grid' | 'list';
export type FilterType = 'all' | 'video' | 'image' | 'folder';
