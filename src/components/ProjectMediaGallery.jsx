import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Image as ImageIcon,
  Play,
  X,
} from 'lucide-react';
import { getOptimizedImageUrl } from '../utils/cloudinary';

function parseVideoEmbed(url) {
  if (!url || typeof url !== 'string') return { kind: 'native', src: url, thumb: null };

  // YouTube (watch, share, shorts, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    return {
      kind: 'iframe',
      src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      thumb: null,
    };
  }

  return { kind: 'native', src: url, thumb: null };
}

function normalizeProjectMedia(project) {
  if (!project) return [];

  const items = [];
  const seenUrls = new Set();

  const pushItem = (raw, fallbackType = 'image') => {
    if (!raw) return;
    const item = typeof raw === 'string' ? { type: fallbackType, url: raw } : raw;
    if (!item.url || seenUrls.has(item.url)) return;
    seenUrls.add(item.url);

    const inferredType =
      item.type ||
      (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(item.url) ||
      /youtube\.com|youtu\.be|vimeo\.com|\/video\/upload\//i.test(item.url)
        ? 'video'
        : fallbackType);

    const videoMeta = inferredType === 'video' ? parseVideoEmbed(item.url) : null;

    items.push({
      id: `${inferredType}-${items.length}`,
      type: inferredType,
      url: item.url,
      poster: item.poster || videoMeta?.thumb || project.image || null,
      caption: item.caption || '',
      videoMeta,
    });
  };

  if (project.image) {
    pushItem({ type: 'image', url: project.image, caption: `${project.title} — Cover View` }, 'image');
  }

  if (Array.isArray(project.gallery)) {
    project.gallery.forEach((entry) => pushItem(entry, 'image'));
  }

  if (Array.isArray(project.images)) {
    project.images.forEach((entry) => pushItem(entry, 'image'));
  }

  if (Array.isArray(project.videos)) {
    project.videos.forEach((entry) => pushItem(entry, 'video'));
  }

  return items;
}

export default function ProjectMediaGallery({ project }) {
  const allMedia = useMemo(() => normalizeProjectMedia(project), [project]);

  const [filter, setFilter] = useState('all');
  const [activeId, setActiveId] = useState(() => allMedia[0]?.id || null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const photoCount = useMemo(() => allMedia.filter((m) => m.type === 'image').length, [allMedia]);
  const videoCount = useMemo(() => allMedia.filter((m) => m.type === 'video').length, [allMedia]);

  const visibleMedia = useMemo(() => {
    if (filter === 'image') return allMedia.filter((m) => m.type === 'image');
    if (filter === 'video') return allMedia.filter((m) => m.type === 'video');
    return allMedia;
  }, [allMedia, filter]);

  const activeIndex = useMemo(() => {
    const idx = visibleMedia.findIndex((m) => m.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [visibleMedia, activeId]);

  const currentItem = visibleMedia[activeIndex] || visibleMedia[0] || null;

  const handlePrev = useCallback(() => {
    if (visibleMedia.length <= 1) return;
    const prevIdx = (activeIndex - 1 + visibleMedia.length) % visibleMedia.length;
    setActiveId(visibleMedia[prevIdx].id);
  }, [activeIndex, visibleMedia]);

  const handleNext = useCallback(() => {
    if (visibleMedia.length <= 1) return;
    const nextIdx = (activeIndex + 1) % visibleMedia.length;
    setActiveId(visibleMedia[nextIdx].id);
  }, [activeIndex, visibleMedia]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, handlePrev, handleNext]);

  if (!currentItem) return null;

  const renderActiveMedia = (item, isLightbox = false) => {
    if (item.type === 'video') {
      if (item.videoMeta?.kind === 'iframe') {
        return (
          <iframe
            key={item.id}
            src={item.videoMeta.src}
            title={item.caption || `${project.title} video`}
            className={
              isLightbox
                ? 'w-full max-w-5xl aspect-video rounded-xl border border-white/15 bg-black'
                : 'w-full h-full border-0 bg-black'
            }
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        );
      }

      return (
        <video
          key={item.id}
          src={item.url}
          poster={item.poster || undefined}
          controls
          playsInline
          preload="metadata"
          className={
            isLightbox
              ? 'w-full max-w-5xl max-h-[82dvh] rounded-xl bg-black object-contain'
              : 'w-full h-full bg-black object-contain'
          }
        />
      );
    }

    const optimizedSrc = getOptimizedImageUrl(item.url, isLightbox ? 1600 : 1200);
    return (
      <img
        key={item.id}
        src={optimizedSrc}
        alt={item.caption || `${project.title} in ${project.location}`}
        className={
          isLightbox
            ? 'max-w-full max-h-[82dvh] w-auto h-auto object-contain rounded-xl'
            : 'w-full h-full object-cover'
        }
      />
    );
  };

  return (
    <div className="space-y-4">
      {/* Media Type Filter Bar (shown when multiple items or videos exist) */}
      {(allMedia.length > 1 || videoCount > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: `All Media (${allMedia.length})` },
              { id: 'image', label: `Photos (${photoCount})`, icon: ImageIcon },
              ...(videoCount > 0
                ? [{ id: 'video', label: `Videos (${videoCount})`, icon: Film }]
                : []),
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    const nextList =
                      tab.id === 'all'
                        ? allMedia
                        : allMedia.filter((m) => m.type === tab.id);
                    if (nextList[0]) setActiveId(nextList[0].id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-accent shadow-sm'
                      : 'bg-neutral-light text-neutral-muted hover:text-primary border border-gray-200'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-bold text-neutral-muted">
            {activeIndex + 1} / {visibleMedia.length}
          </span>
        </div>
      )}

      {/* Main Viewer Stage */}
      <div className="relative rounded-xl overflow-hidden shadow-2xl border border-gray-200 bg-[#07111f] h-[270px] sm:h-[380px] md:h-[460px] group">
        {renderActiveMedia(currentItem, false)}

        {/* Top-Right Controls: Expand to Lightbox */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
          <span className="bg-black/65 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-white/15 inline-flex items-center gap-1">
            {currentItem.type === 'video' ? (
              <>
                <Film className="w-3 h-3 text-accent" />
                <span>Video</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-3 h-3 text-accent" />
                <span>Photo</span>
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open fullscreen gallery view"
            className="bg-black/65 backdrop-blur-sm hover:bg-accent text-white hover:text-primary p-2 rounded-full border border-white/20 transition-colors cursor-pointer shadow-lg"
          >
            <Expand className="w-4 h-4" />
          </button>
        </div>

        {/* Left / Right Navigation Arrows */}
        {visibleMedia.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous media"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/60 hover:bg-accent text-white hover:text-primary p-2 rounded-full border border-white/15 transition-all cursor-pointer shadow-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next media"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/60 hover:bg-accent text-white hover:text-primary p-2 rounded-full border border-white/15 transition-all cursor-pointer shadow-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Caption Overlay (only on photos so video controls stay unobstructed) */}
        {currentItem.caption && currentItem.type === 'image' && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 py-3 text-white pointer-events-none">
            <p className="text-xs sm:text-sm font-semibold">{currentItem.caption}</p>
          </div>
        )}
      </div>

      {/* Caption under video so video player bar isn't covered */}
      {currentItem.caption && currentItem.type === 'video' && (
        <p className="text-xs sm:text-sm font-semibold text-primary px-1">
          {currentItem.caption}
        </p>
      )}

      {/* Thumbnail Strip */}
      {visibleMedia.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2.5 pt-1">
          {visibleMedia.map((item) => {
            const isActive = item.id === currentItem.id;
            const thumbSrc =
              item.type === 'image'
                ? getOptimizedImageUrl(item.url, 400)
                : item.poster
                  ? getOptimizedImageUrl(item.poster, 400)
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                aria-label={item.caption || `View ${item.type}`}
                className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-[#07111f] ${
                  isActive
                    ? 'border-accent shadow-md ring-2 ring-accent/30'
                    : 'border-gray-200 opacity-75 hover:opacity-100 hover:border-primary/40'
                }`}
              >
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={item.caption || 'Project thumbnail'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Film className="w-5 h-5 text-accent" />
                  </div>
                )}

                {item.type === 'video' && (
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                    <span className="h-7 w-7 rounded-full bg-accent text-primary flex items-center justify-center shadow">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Viewport Lightbox */}
      {typeof document !== 'undefined' &&
        lightboxOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} media viewer`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 h-dvh w-screen z-[130] bg-black/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close media viewer"
              className="absolute top-4 right-4 z-30 bg-white/10 hover:bg-accent text-white hover:text-primary p-2.5 rounded-full border border-white/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl flex flex-col items-center justify-center gap-3"
            >
              <div className="relative w-full flex items-center justify-center">
                {renderActiveMedia(currentItem, true)}

                {visibleMedia.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous media"
                      className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 bg-black/65 hover:bg-accent text-white hover:text-primary p-2.5 rounded-full border border-white/20 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next media"
                      className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 bg-black/65 hover:bg-accent text-white hover:text-primary p-2.5 rounded-full border border-white/20 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="text-center text-white space-y-1">
                {currentItem.caption && (
                  <p className="text-sm font-semibold">{currentItem.caption}</p>
                )}
                <p className="text-xs text-gray-400">
                  {activeIndex + 1} of {visibleMedia.length}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
