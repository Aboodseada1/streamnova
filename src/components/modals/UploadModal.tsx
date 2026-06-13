import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, File, Film, Image, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useStore } from '@/store/useStore';

interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  initialFiles?: File[];
}

export function UploadModal({ isOpen, onClose, onComplete, initialFiles }: UploadModalProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { currentPath } = useStore();

  const allowedTypes = ['video/mp4', 'image/png', 'image/jpeg', 'image/gif', 'image/webp'];

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const validFiles = Array.from(newFiles).filter(file =>
      allowedTypes.includes(file.type)
    );

    const uploadFiles: UploadFile[] = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substring(2, 9),
      progress: 0,
      status: 'pending',
    }));

    setFiles(prev => [...prev, ...uploadFiles]);
  }, []);

  useEffect(() => {
    if (isOpen && initialFiles && initialFiles.length > 0) {
      addFiles(initialFiles);
    }
  }, [isOpen, initialFiles, addFiles]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const uploadFile = async (uploadFile: UploadFile): Promise<void> => {
    const formData = new FormData();
    formData.append('file', uploadFile.file);
    formData.append('folder', currentPath);

    try {
      setFiles(prev => prev.map(f =>
        f.id === uploadFile.id ? { ...f, status: 'uploading' } : f
      ));

      const xhr = new XMLHttpRequest();

      await new Promise<void>((resolve, reject) => {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            setFiles(prev => prev.map(f =>
              f.id === uploadFile.id ? { ...f, progress } : f
            ));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setFiles(prev => prev.map(f =>
              f.id === uploadFile.id ? { ...f, status: 'success', progress: 100 } : f
            ));
            resolve();
          } else {
            reject(new Error('Upload failed'));
          }
        };

        xhr.onerror = () => reject(new Error('Network error'));

        xhr.open('POST', '/api.php?action=upload');
        xhr.send(formData);
      });
    } catch (error) {
      setFiles(prev => prev.map(f =>
        f.id === uploadFile.id ? {
          ...f,
          status: 'error',
          error: error instanceof Error ? error.message : 'Upload failed'
        } : f
      ));
    }
  };

  const handleUpload = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setIsUploading(true);

    // Upload files sequentially
    for (const file of pendingFiles) {
      await uploadFile(file);
    }

    setIsUploading(false);
    onComplete();
  };

  const handleClose = () => {
    if (!isUploading) {
      setFiles([]);
      onClose();
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('video/')) return <Film className="w-5 h-5 text-blue-500" />;
    if (type.startsWith('image/')) return <Image className="w-5 h-5 text-green-500" />;
    return <File className="w-5 h-5 text-dark-400" />;
  };

  const formatSize = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const successCount = files.filter(f => f.status === 'success').length;

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="w-full max-w-2xl bg-dark-900 border border-dark-700 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-dark-700">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary-500/20">
                  <Upload className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Upload Media</h2>
                  <p className="text-sm text-dark-400">
                    To: <span className="text-primary-400 font-medium">{currentPath.replace(/^files\//, '') || 'Home'}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                disabled={isUploading}
                className="p-2 hover:bg-dark-800 rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "m-4 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all",
                isDragOver
                  ? "border-primary-500 bg-primary-500/10"
                  : "border-dark-700 hover:border-dark-500 hover:bg-dark-800/50"
              )}
            >
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={allowedTypes.join(',')}
                onChange={(e) => e.target.files && addFiles(e.target.files)}
                className="hidden"
              />
              <div className="text-center">
                <Upload className={cn(
                  "w-12 h-12 mx-auto mb-3 transition-colors",
                  isDragOver ? "text-primary-500" : "text-dark-500"
                )} />
                <p className="font-medium mb-1">
                  {isDragOver ? 'Drop files here' : 'Drag & drop files here'}
                </p>
                <p className="text-sm text-dark-400">
                  or click to browse • MP4, PNG, JPG, GIF, WebP
                </p>
              </div>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="max-h-[250px] overflow-y-auto mx-4 mb-4 space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 p-3 bg-dark-800 rounded-xl"
                  >
                    {getFileIcon(file.file.type)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{file.file.name}</p>
                      <div className="flex items-center gap-2 text-xs text-dark-400">
                        <span>{formatSize(file.file.size)}</span>
                        {file.status === 'uploading' && (
                          <span className="text-primary-500">{file.progress}%</span>
                        )}
                        {file.status === 'error' && (
                          <span className="text-red-500">{file.error}</span>
                        )}
                      </div>
                      {file.status === 'uploading' && (
                        <div className="mt-1 h-1 bg-dark-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 transition-all"
                            style={{ width: `${file.progress}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {file.status === 'pending' && (
                        <button
                          onClick={() => removeFile(file.id)}
                          className="p-1 hover:bg-dark-700 rounded transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      {file.status === 'uploading' && (
                        <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                      )}
                      {file.status === 'success' && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                      {file.status === 'error' && (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="p-4 border-t border-dark-700 flex gap-3">
              <button
                onClick={handleClose}
                disabled={isUploading}
                className="flex-1 px-4 py-3 bg-dark-800 hover:bg-dark-700 disabled:opacity-50 rounded-xl font-medium transition-colors"
              >
                {successCount > 0 && !isUploading ? 'Done' : 'Cancel'}
              </button>
              {pendingCount > 0 && (
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex-1 px-4 py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Upload {pendingCount} file{pendingCount !== 1 ? 's' : ''}
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
