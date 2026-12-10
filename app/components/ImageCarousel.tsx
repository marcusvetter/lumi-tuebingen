"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { CarouselImage } from "../lib/content";

/** Minimum horizontal swipe distance before the carousel changes the image. */
const SWIPE_THRESHOLD = 40;

/**
 * A simple image carousel: arrows on every screen size and horizontal swipes on
 * touch devices. There is no auto-play and no fancy transition on purpose.
 */
export default function ImageCarousel({
  images = [],
}: {
  images?: CarouselImage[];
}) {
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  if (images.length === 0) {
    return null;
  }

  // Guard against an editor removing images while the selected index is past
  // the end.
  const currentIndex = Math.min(index, images.length - 1);
  const currentImage = images[currentIndex];
  const hasMultipleImages = images.length > 1;

  const goTo = (nextIndex: number) => {
    setIndex(Math.max(0, Math.min(nextIndex, images.length - 1)));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    swipeStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const origin = swipeStart.current;
    swipeStart.current = null;

    if (!origin) return;

    const deltaX = event.clientX - origin.x;
    const deltaY = event.clientY - origin.y;

    // Ignore vertical gestures, so scrolling the page still works.
    if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }

    goTo(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
  };

  return (
    <div
      className="relative mb-8"
      role="region"
      aria-roledescription="Karussell"
      aria-label="Bildergalerie"
    >
      <div
        className="relative aspect-[4/3] w-full touch-pan-y select-none overflow-hidden rounded-lg bg-neutral-100 sm:aspect-[16/9]"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        <img
          src={currentImage.image}
          alt={currentImage.alt ?? ""}
          className="h-full w-full object-cover"
          draggable={false}
          loading="lazy"
        />
      </div>

      {hasMultipleImages && (
        <>
          <button
            type="button"
            onClick={() => goTo(currentIndex - 1)}
            disabled={currentIndex === 0}
            aria-label="Vorheriges Bild"
            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-2xl text-black shadow hover:bg-white disabled:cursor-default disabled:opacity-30"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(currentIndex + 1)}
            disabled={currentIndex === images.length - 1}
            aria-label="Nächstes Bild"
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-2xl text-black shadow hover:bg-white disabled:cursor-default disabled:opacity-30"
          >
            <span aria-hidden="true">›</span>
          </button>
          <div
            className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white"
            aria-live="polite"
          >
            {currentIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  );
}
