import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Grid, Images, X } from 'lucide-react';
import { PhotoMemory, ThemePalette } from '../types/gift';

interface MemoryGalleryProps {
  memories: PhotoMemory[];
  palette: ThemePalette;
}

export const MemoryGallery: React.FC<MemoryGalleryProps> = ({ memories, palette }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid');
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (carouselIndex >= memories.length && memories.length > 0) {
      setCarouselIndex(0);
    }
  }, [memories.length, carouselIndex]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % memories.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + memories.length) % memories.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, memories.length]);

  const rotations = ['-1.5deg', '1.2deg', '-0.8deg', '1.6deg', '-1.1deg', '0.9deg'];

  if (memories.length === 0) {
    return (
      <div
        className="rounded-2xl p-10 text-center border"
        style={{
          backgroundColor: palette.bgSurface,
          borderColor: palette.border,
          color: palette.textSecondary,
        }}
      >
        <Camera className="w-8 h-8 mx-auto mb-3 opacity-60" aria-hidden="true" />
        <p className="text-sm font-medium" style={{ color: palette.textPrimary }}>
          No photos added yet
        </p>
        <p className="text-xs mt-1">
          Upload favorite snapshots in the Creator Studio to populate this gallery.
        </p>
      </div>
    );
  }

  const activeMemory = selectedIndex !== null ? memories[selectedIndex] : null;

  return (
    <div className="space-y-6">
      {/* Gallery Layout Switcher */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="text-sm" style={{ color: palette.textSecondary }}>
          Click any Polaroid to inspect the full moment
        </p>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl border"
          style={{
            backgroundColor: palette.bgSurface,
            borderColor: palette.border,
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            style={
              viewMode === 'grid'
                ? { backgroundColor: palette.accent, color: palette.accentText }
                : { color: palette.textSecondary }
            }
          >
            <Grid className="w-3.5 h-3.5" aria-hidden="true" />
            Polaroid Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('carousel')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            style={
              viewMode === 'carousel'
                ? { backgroundColor: palette.accent, color: palette.accentText }
                : { color: palette.textSecondary }
            }
          >
            <Images className="w-3.5 h-3.5" aria-hidden="true" />
            Swipe Deck
          </button>
        </div>
      </div>

      {/* Polaroid Masonry / Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
          {memories.map((memory, index) => {
            const rotation = rotations[index % rotations.length];
            const isBroken = brokenIds[memory.id];
            return (
              <button
                key={memory.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className="group text-left p-3.5 pb-5 rounded-sm shadow-lg transition-transform duration-300 hover:scale-[1.02] hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4"
                style={{
                  backgroundColor: palette.polaroidBg,
                  color: palette.polaroidText,
                  transform: `rotate(${rotation})`,
                  boxShadow: palette.isDark
                    ? '0 18px 40px -12px rgba(0, 0, 0, 0.7)'
                    : '0 18px 36px -14px rgba(31, 27, 24, 0.22)',
                }}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-200 mb-3.5 relative">
                  {isBroken ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-zinc-100 text-zinc-500">
                      <Camera className="w-7 h-7 mb-2 opacity-50" aria-hidden="true" />
                      <span className="text-xs text-center">{memory.caption}</span>
                    </div>
                  ) : (
                    <img
                      src={memory.src}
                      alt={memory.caption}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenIds((prev) => ({ ...prev, [memory.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="px-1 space-y-1">
                  <p className="font-editorial text-[15px] leading-snug line-clamp-2 font-medium">
                    {memory.caption}
                  </p>
                  <p className="text-xs opacity-65 font-mono tabular-nums">
                    {memory.date}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Swipeable Carousel Deck */
        <div className="max-w-xl mx-auto">
          <div
            className="p-4 pb-6 rounded-sm shadow-xl transition-all"
            style={{
              backgroundColor: palette.polaroidBg,
              color: palette.polaroidText,
              boxShadow: palette.isDark
                ? '0 24px 50px -12px rgba(0, 0, 0, 0.75)'
                : '0 20px 40px -14px rgba(31, 27, 24, 0.22)',
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(carouselIndex)}
              className="w-full text-left group focus-visible:outline-2"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-200 mb-4">
                {brokenIds[memories[carouselIndex].id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-zinc-100 text-zinc-500">
                    <Camera className="w-8 h-8 mb-2 opacity-50" aria-hidden="true" />
                    <span className="text-xs">{memories[carouselIndex].caption}</span>
                  </div>
                ) : (
                  <img
                    src={memories[carouselIndex].src}
                    alt={memories[carouselIndex].caption}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenIds((prev) => ({
                        ...prev,
                        [memories[carouselIndex].id]: true,
                      }))
                    }
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                )}
              </div>
              <div className="px-1 space-y-1.5">
                <p className="font-editorial text-lg leading-snug font-medium">
                  {memories[carouselIndex].caption}
                </p>
                <p className="text-xs opacity-65 font-mono tabular-nums">
                  {memories[carouselIndex].date}
                </p>
              </div>
            </button>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center justify-between mt-5">
            <button
              type="button"
              onClick={() =>
                setCarouselIndex(
                  (prev) => (prev - 1 + memories.length) % memories.length
                )
              }
              aria-label="Previous memory"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0"
              style={{
                backgroundColor: palette.bgSurface,
                borderColor: palette.border,
                color: palette.textPrimary,
              }}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Prev
            </button>

            <span
              className="text-xs font-mono tabular-nums"
              style={{ color: palette.textSecondary }}
            >
              {carouselIndex + 1} / {memories.length}
            </span>

            <button
              type="button"
              onClick={() =>
                setCarouselIndex((prev) => (prev + 1) % memories.length)
              }
              aria-label="Next memory"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0"
              style={{
                backgroundColor: palette.bgSurface,
                borderColor: palette.border,
                color: palette.textPrimary,
              }}
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activeMemory && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Memory photo lightbox"
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/85 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full rounded-sm p-4 sm:p-6 shadow-2xl"
            style={{
              backgroundColor: palette.polaroidBg,
              color: palette.polaroidText,
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close lightbox"
              className="absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
              }}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-200 mb-5">
              <img
                src={activeMemory.src}
                alt={activeMemory.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain bg-zinc-950/5"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="font-editorial text-xl leading-snug font-medium">
                  {activeMemory.caption}
                </p>
                <p className="text-xs opacity-65 font-mono tabular-nums">
                  {activeMemory.date} · Photo {selectedIndex + 1} of {memories.length}
                </p>
              </div>

              {memories.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + memories.length) % memories.length
                      )
                    }
                    aria-label="Previous photo"
                    className="p-2.5 rounded-lg border border-black/15 hover:bg-black/5 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % memories.length)
                    }
                    aria-label="Next photo"
                    className="p-2.5 rounded-lg border border-black/15 hover:bg-black/5 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
