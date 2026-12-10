"use client";

import { useRef, useState, type PointerEvent, type SyntheticEvent } from "react";
import type { CarouselImage } from "../lib/content";

/** Minimum horizontal swipe distance before the carousel changes the image. */
const SWIPE_THRESHOLD = 40;

/**
 * A simple image carousel: arrows on every screen size and horizontal swipes on
 * touch devices. The frame follows the image’s own aspect ratio, and each new
 * image fades in over the previous one.
 */
export default function ImageCarousel({ images = [] }: { images?: CarouselImage[] }) {
  const [index, setIndex] = useState(0);
  // The image shown underneath while the new image fades in.
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  // Width / height of the current image. Knowing it up front keeps the frame
  // from collapsing while the next image loads, which makes Safari jump.
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  // Only the result of the most recent navigation may update the carousel.
  const navigationId = useRef(0);

  if (images.length === 0) {
    return null;
  }

  // Guard against an editor removing images while the selected index is past
  // the end.
  const currentIndex = Math.min(index, images.length - 1);
  const currentImage = images[currentIndex];
  const hasMultipleImages = images.length > 1;

  const goTo = (nextIndex: number) => {
    const target = Math.max(0, Math.min(nextIndex, images.length - 1));
    if (target === currentIndex) return;

    const id = ++navigationId.current;

    // Load and decode the next image before switching. That way the frame can
    // take on its aspect ratio right away instead of collapsing to zero height
    // for a frame, which shifts the page (most noticeable in Safari).
    const preload = new window.Image();
    preload.src = images[target].image;

    const apply = () => {
      if (id !== navigationId.current) return;

      if (preload.naturalWidth > 0 && preload.naturalHeight > 0) {
        setAspectRatio(preload.naturalWidth / preload.naturalHeight);
      }

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // The static image underneath is only needed for the fade animation.
      setLeavingIndex(reducedMotion ? null : currentIndex);
      setIndex(target);
    };

    const decodeThenApply = () => {
      // Decoding first avoids fading in an image that is not painted yet.
      if (typeof preload.decode === "function") {
        preload.decode().then(apply, apply);
      } else {
        apply();
      }
    };

    if (preload.complete && preload.naturalWidth > 0) {
      decodeThenApply();
    } else {
      preload.addEventListener("load", decodeThenApply, { once: true });
      preload.addEventListener("error", apply, { once: true });
    }
  };

  /** Picks up the aspect ratio on the initial render and as a fallback. */
  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    if (image.naturalWidth > 0 && image.naturalHeight > 0) {
      setAspectRatio(image.naturalWidth / image.naturalHeight);
    }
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
        className="relative w-full touch-pan-y select-none overflow-hidden rounded-lg bg-neutral-100"
        style={aspectRatio ? { aspectRatio } : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        {leavingIndex !== null && (
          <img
            src={images[leavingIndex].image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
        )}
        <img
          key={currentIndex}
          src={currentImage.image}
          alt={currentImage.alt ?? ""}
          className={`${
            aspectRatio
              ? "absolute inset-0 h-full w-full object-cover"
              : "block h-auto w-full"
          } ${leavingIndex !== null ? "lumi-carousel-fade-in" : ""}`}
          draggable={false}
          loading="lazy"
          onLoad={handleImageLoad}
          onAnimationEnd={() => setLeavingIndex(null)}
        />
      </div>

      {hasMultipleImages && (
        <>
          <button
            type="button"
            onClick={() => goTo(currentIndex - 1)}
            disabled={currentIndex === 0}
            aria-label="Vorheriges Bild"
            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-black shadow hover:bg-white disabled:cursor-default disabled:opacity-30"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => goTo(currentIndex + 1)}
            disabled={currentIndex === images.length - 1}
            aria-label="Nächstes Bild"
            className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-black shadow hover:bg-white disabled:cursor-default disabled:opacity-30"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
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
