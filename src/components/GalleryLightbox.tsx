"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

export interface LightboxPhoto {
  id?: string | number;
  _id?: string;
  title: string;
  category: string;
  image: string;
  description?: string;
}

interface GalleryLightboxProps {
  photos: LightboxPhoto[];
  selectedIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export default function GalleryLightbox({
  photos,
  selectedIndex,
  onClose,
  onSelectIndex,
}: GalleryLightboxProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [direction, setDirection] = useState(0);
  const [mounted, setMounted] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isOpen = selectedIndex !== null && selectedIndex >= 0 && selectedIndex < photos.length;
  const currentPhoto = isOpen ? photos[selectedIndex] : null;

  const goPrev = () => {
    if (selectedIndex === null || photos.length <= 1) return;
    setIsZoomed(false);
    setDirection(-1);
    onSelectIndex((selectedIndex - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    if (selectedIndex === null || photos.length <= 1) return;
    setIsZoomed(false);
    setDirection(1);
    onSelectIndex((selectedIndex + 1) % photos.length);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  useEffect(() => {
    setIsZoomed(false);
  }, [selectedIndex]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && currentPhoto && selectedIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-3 sm:p-6 backdrop-blur-xl"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (diff > 50) goPrev();
              else if (diff < -50) goNext();
              touchStartX.current = null;
            }}
            className="relative bg-[#120726] border border-purple-500/45 rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-[0_0_70px_rgba(168,85,247,0.45)] flex flex-col"
          >
            {/* Top Controls Bar */}
            <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none">
              <div className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-purple-500/40 text-xs font-extrabold text-purple-200 tracking-wider pointer-events-auto">
                {selectedIndex + 1} / {photos.length}
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  className="p-2.5 bg-black/65 hover:bg-purple-900/80 text-white rounded-full transition-colors border border-purple-500/40 backdrop-blur-md cursor-pointer"
                  aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                  title={isZoomed ? "Zoom out" : "Zoom in"}
                >
                  {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2.5 bg-black/65 hover:bg-red-900/80 text-white rounded-full transition-colors border border-purple-500/40 backdrop-blur-md cursor-pointer"
                  aria-label="Close lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Stage with Blurred Ambient Backdrop */}
            <div className="relative w-full h-[46vh] sm:h-[58vh] shrink-0 bg-[#07020e] flex items-center justify-center overflow-hidden select-none">
              {/* Soft blurred photo backdrop */}
              <Image
                src={currentPhoto.image}
                alt=""
                fill
                className="object-cover scale-110 blur-2xl opacity-35 pointer-events-none"
                unoptimized
              />

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentPhoto.image + selectedIndex}
                  custom={direction}
                  initial={{ opacity: 0, x: direction >= 0 ? 30 : -30, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: isZoomed ? 1.45 : 1 }}
                  exit={{ opacity: 0, x: direction >= 0 ? -30 : 30, scale: 0.98 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setIsZoomed((z) => !z)}
                  className={`relative w-full h-full ${isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
                >
                  <Image
                    src={currentPhoto.image}
                    alt={currentPhoto.title}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </motion.div>
              </AnimatePresence>

              {/* Prev / Next Navigation Buttons */}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-black/65 hover:bg-purple-800/90 text-white border border-purple-500/40 backdrop-blur-md transition-all hover:scale-110 active:scale-95 cursor-pointer"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-black/65 hover:bg-purple-800/90 text-white border border-purple-500/40 backdrop-blur-md transition-all hover:scale-110 active:scale-95 cursor-pointer"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Info & Interactive Thumbnail Strip */}
            <div className="p-4 sm:p-6 bg-[#090410] border-t border-purple-900/60 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="px-3 py-1 bg-purple-950 text-fuchsia-300 border border-purple-700/60 rounded-full text-[11px] font-bold uppercase tracking-wider inline-block mb-1.5">
                    {currentPhoto.category}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-white">{currentPhoto.title}</h2>
                  {currentPhoto.description && (
                    <p className="text-xs sm:text-sm text-purple-200/80 mt-1 font-light">
                      {currentPhoto.description}
                    </p>
                  )}
                </div>
              </div>

              {photos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {photos.map((thumb, idx) => {
                    const active = idx === selectedIndex;
                    return (
                      <button
                        key={thumb._id || thumb.id || idx}
                        type="button"
                        onClick={() => {
                          setDirection(idx > selectedIndex ? 1 : -1);
                          onSelectIndex(idx);
                        }}
                        className={`relative w-14 h-10 sm:w-16 sm:h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                          active
                            ? "border-fuchsia-400 scale-105 shadow-[0_0_15px_rgba(232,121,249,0.7)]"
                            : "border-purple-900/50 opacity-55 hover:opacity-100"
                        }`}
                        aria-label={`View ${thumb.title}`}
                      >
                        <Image
                          src={thumb.image}
                          alt={thumb.title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
