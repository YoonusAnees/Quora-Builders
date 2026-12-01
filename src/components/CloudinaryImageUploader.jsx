import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { getOptimizedImageUrl, uploadToCloudinary } from '../utils/cloudinary';

const DEFAULT_STORAGE_KEY = 'quora_builders_cloudinary_images';
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function readStoredImages(storageKey) {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.url === 'string');
  } catch {
    return [];
  }
}

function persistStoredImages(storageKey, images) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(images));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Reusable frontend-only Cloudinary image uploader and gallery preview.
 * Stores returned `secure_url` items in React state and `localStorage`,
 * and renders optimized Cloudinary URLs via `getOptimizedImageUrl`.
 */
export default function CloudinaryImageUploader({
  storageKey = DEFAULT_STORAGE_KEY,
  label = 'Site & Reference Photos (Optional)',
  helperText = 'Upload plot, slope, or architectural reference images (PNG, JPG, WebP up to 10MB).',
  previewWidth = 800,
  maxFiles = 8,
  onImagesChange,
}) {
  const inputId = useId();
  const fileInputRef = useRef(null);

  const [images, setImages] = useState(() => readStoredImages(storageKey));
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  useEffect(() => {
    persistStoredImages(storageKey, images);
    if (typeof onImagesChange === 'function') {
      onImagesChange(images);
    }
  }, [images, storageKey, onImagesChange]);

  const handleFiles = async (fileList) => {
    const selectedFiles = Array.from(fileList || []);
    if (selectedFiles.length === 0) return;

    setError('');

    const remainingSlots = Math.max(0, maxFiles - images.length);
    if (remainingSlots === 0) {
      setError(`Maximum of ${maxFiles} images allowed. Remove an image to upload another.`);
      return;
    }

    const filesToProcess = selectedFiles.slice(0, remainingSlots);
    const oversized = filesToProcess.find((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (oversized) {
      setError(`"${oversized.name}" exceeds the 10MB size limit.`);
      return;
    }

    setIsUploading(true);
    const newlyUploaded = [];
    const errors = [];

    for (let i = 0; i < filesToProcess.length; i++) {
      const file = filesToProcess[i];
      setUploadStatus(`Uploading ${i + 1} of ${filesToProcess.length}...`);
      try {
        const result = await uploadToCloudinary(file);
        newlyUploaded.push(result);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to upload ${file.name}.`);
      }
    }

    if (newlyUploaded.length > 0) {
      setImages((prev) => {
        const existingUrls = new Set(prev.map((item) => item.url));
        const uniqueNew = newlyUploaded.filter((item) => !existingUrls.has(item.url));
        return [...prev, ...uniqueNew];
      });
    }

    if (selectedFiles.length > remainingSlots) {
      errors.push(`Only ${remainingSlots} additional image(s) could be added (limit: ${maxFiles}).`);
    }

    if (errors.length > 0) {
      setError(errors[0]);
    }

    setIsUploading(false);
    setUploadStatus('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e) => {
    handleFiles(e.target.files);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isUploading) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (urlToRemove) => {
    setImages((prev) => prev.filter((item) => item.url !== urlToRemove));
  };

  const handleClearAll = () => {
    setImages([]);
    setError('');
  };

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(''), 2000);
    } catch {
      setError('Unable to copy URL to clipboard.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-xs font-extrabold uppercase text-primary tracking-wider"
        >
          {label}
        </label>
        {images.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-semibold text-neutral-muted hover:text-red-600 transition-colors cursor-pointer"
          >
            Clear all ({images.length})
          </button>
        )}
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isUploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded border-2 border-dashed p-5 text-center transition-all duration-200 ${
          isDragging
            ? 'border-accent bg-accent/10'
            : 'border-gray-300 bg-neutral-light hover:border-accent hover:bg-white'
        }`}
      >
        <input
          id={inputId}
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={isUploading}
          onChange={handleFileChange}
          className="sr-only"
        />

        <label
          htmlFor={inputId}
          className={`flex flex-col items-center justify-center gap-2 ${
            isUploading ? 'cursor-wait opacity-75' : 'cursor-pointer'
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="h-7 w-7 text-accent animate-spin" />
              <span className="text-xs font-bold text-primary">
                {uploadStatus || 'Uploading to Cloudinary...'}
              </span>
            </>
          ) : (
            <>
              <div className="h-10 w-10 rounded-full bg-primary/5 flex items-center justify-center text-primary">
                <ImagePlus className="h-5 w-5 text-accent" />
              </div>
              <div className="text-xs font-semibold text-primary">
                <span className="text-accent font-bold underline">Click to select images</span> or drag
                and drop
              </div>
              <p className="text-[11px] text-neutral-muted">{helperText}</p>
            </>
          )}
        </label>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 rounded border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss upload error"
            className="text-red-500 hover:text-red-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Uploaded Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          {images.map((item) => {
            const optimizedUrl = getOptimizedImageUrl(item.url, previewWidth);
            const isCopied = copiedUrl === item.url;

            return (
              <div
                key={item.publicId || item.url}
                className="group relative overflow-hidden rounded border border-gray-200 bg-white shadow-sm"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
                  <img
                    src={optimizedUrl}
                    alt={item.displayName || 'Uploaded construction photo'}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-center justify-between gap-1 px-2 py-1.5 bg-white border-t border-gray-100">
                  <span
                    className="truncate text-[11px] font-medium text-primary"
                    title={item.displayName}
                  >
                    {item.displayName || 'Image'}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(optimizedUrl)}
                      aria-label="Copy optimized image URL"
                      title="Copy optimized URL"
                      className="p-1 rounded text-neutral-muted hover:text-primary hover:bg-gray-100 cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <a
                      href={optimizedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open image in new tab"
                      title="Open image"
                      className="p-1 rounded text-neutral-muted hover:text-primary hover:bg-gray-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.url)}
                      aria-label="Remove image"
                      title="Remove image"
                      className="p-1 rounded text-neutral-muted hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
