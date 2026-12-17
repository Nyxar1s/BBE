"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

type Photo = { image_url: string; caption: string; description: string | null };

const INITIAL = 6;
const STEP = 6;

/** 1 column on phones, 2 on tablets, 3 on desktops (matches Tailwind's sm and lg breakpoints). */
function subscribe(onChange: () => void) {
  const queries = ["(min-width: 640px)", "(min-width: 1024px)"].map((q) => window.matchMedia(q));
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}
const getColumns = () => (window.matchMedia("(min-width: 1024px)").matches ? 3 : window.matchMedia("(min-width: 640px)").matches ? 2 : 1);
const getServerColumns = () => 3;

/**
 * Masonry gallery: every photo keeps its original shape (portrait, landscape or square), never cropped.
 * Photos are dealt left to right across equal-width columns, so the reading order stays natural
 * and "View More" adds photos to the bottom without moving the ones already shown.
 */
export function Gallery({ photos }: { photos: Photo[] }) {
  const [visible, setVisible] = useState(INITIAL);
  const [open, setOpen] = useState<number | null>(null);
  const columnCount = useSyncExternalStore(subscribe, getColumns, getServerColumns);

  const shown = photos.slice(0, visible);
  const columns: { photo: Photo; index: number }[][] = Array.from({ length: columnCount }, () => []);
  shown.forEach((photo, index) => columns[index % columnCount].push({ photo, index }));

  return (
    <>
      {/* Columns keep a fixed width, so one or two photos sit centred instead of stretching. */}
      <div className="flex items-start justify-center gap-2">
        {columns.filter((col) => col.length).map((col, c) => (
          <div key={c} className="flex min-w-0 shrink-0 flex-col gap-2" style={{ width: `calc((100% - ${(columnCount - 1) * 0.5}rem) / ${columnCount})` }}>
            {col.map(({ photo: p, index: i }) => (
              <figure
                key={`${p.image_url}-${i}`}
                data-reveal
                style={{ "--reveal-delay": `${(i % columnCount) * 110}ms` } as React.CSSProperties}
                className="group relative overflow-hidden rounded-2xl border border-line bg-secondary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image_url}
                  alt={p.caption || "BBE event"}
                  loading="lazy"
                  className="block h-auto w-full transition duration-500 group-hover:scale-105"
                />

                {/* Caption sits on the photo, over a dark fade so white text stays readable on light pictures. */}
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-4 pt-14 pb-4 text-white">
                  <div className="min-w-0">
                    <div className="truncate text-[17px] font-bold tracking-tight drop-shadow-sm">{p.caption}</div>
                    <div className="truncate text-[13px] text-white/80">{p.description || "By BBE"}</div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#f0d27a]/70 bg-black/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#f3d98a] backdrop-blur-sm">
                    BBE
                  </span>
                </figcaption>

                {/* The whole photo is a button: click, tap, or focus it and press Enter to enlarge. */}
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`View larger: ${p.caption || "BBE event"}`}
                  className="absolute inset-0 cursor-zoom-in rounded-2xl outline-none"
                />
                <span className="pointer-events-none absolute inset-0 rounded-2xl ring-0 ring-gold transition group-hover:ring-2 group-has-[:focus-visible]:ring-[3px]" />
              </figure>
            ))}
          </div>
        ))}
      </div>

      {open !== null && <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}

      {photos.length > INITIAL && (
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {visible < photos.length && (
            <button type="button" className="rounded-xl bg-fg dark:bg-gold dark:text-ink dark:hover:bg-gold-strong px-6 py-3 text-sm font-semibold text-bg transition hover:bg-gold hover:text-ink" onClick={() => setVisible((v) => v + STEP)}>
              View More Events
            </button>
          )}
          {visible > INITIAL && (
            <button
              type="button"
              className="rounded-xl border border-gold/60 px-6 py-3 text-sm font-semibold text-gold-strong transition hover:bg-gold/10"
              onClick={() => {
                setVisible(INITIAL);
                document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              View Less
            </button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * Full-screen view of one photo. Uses a modal <dialog>, so focus stays inside it, Esc closes it,
 * and focus returns to the photo that was clicked. Arrow keys and swipes move between photos.
 */
function Lightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: Photo[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const p = photos[index];
  const many = photos.length > 1;
  const go = useCallback((step: number) => onChange((index + step + photos.length) % photos.length), [index, onChange, photos.length]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden"; // keep the page behind from scrolling
    // Don't call dialog.close() here: it fires "close", which would unmount the lightbox again.
    // React removes the dialog from the page when it unmounts, which ends the modal anyway.
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={p.caption || "BBE event photo"}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()} // click outside the photo
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null || !many) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
      className="lightbox fixed inset-0 m-0 hidden h-full open:flex max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm sm:p-10"
    >
      <figure className="pointer-events-none flex max-h-full max-w-full flex-col items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={p.image_url}
          src={p.image_url}
          alt={p.caption || "BBE event"}
          className="lightbox-img pointer-events-auto max-h-[calc(100vh-9rem)] max-w-full rounded-xl object-contain shadow-2xl"
        />
        <figcaption className="mt-4 text-center">
          <div className="text-[18px] font-bold tracking-tight">{p.caption}</div>
          <div className="text-[13.5px] text-white/75">
            {p.description || "By BBE"}
            {many && <span className="ml-2 text-white/50">· {index + 1} / {photos.length}</span>}
          </div>
        </figcaption>
      </figure>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        autoFocus
        className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
      >
        <X className="h-5 w-5" />
      </button>
      {many && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous photo"
            className="absolute top-1/2 left-2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:left-5"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next photo"
            className="absolute top-1/2 right-2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:right-5"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}
    </dialog>
  );
}
