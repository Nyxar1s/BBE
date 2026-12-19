"use client";

import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatDate } from "@/lib/format";
import type { PublicAlbum } from "@/lib/types";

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

const photoCount = (n: number) => `${n} ${n === 1 ? "photo" : "photos"}`;

/**
 * Album gallery: one cover per album, in its original shape (never cropped). Opening a cover shows that album's photos.
 * Covers are dealt left to right across equal-width columns, so the reading order stays natural
 * and "View More" adds albums to the bottom without moving the ones already shown.
 */
export function Gallery({ albums }: { albums: PublicAlbum[] }) {
  const [visible, setVisible] = useState(INITIAL);
  const [open, setOpen] = useState<PublicAlbum | null>(null);
  const columnCount = useSyncExternalStore(subscribe, getColumns, getServerColumns);

  const columns: { album: PublicAlbum; index: number }[][] = Array.from({ length: columnCount }, () => []);
  albums.slice(0, visible).forEach((album, index) => columns[index % columnCount].push({ album, index }));

  return (
    <>
      {/* Columns keep a fixed width, so one or two albums sit centred instead of stretching. */}
      <div className="flex items-start justify-center gap-2">
        {columns.filter((col) => col.length).map((col, c) => (
          <div key={c} className="flex min-w-0 shrink-0 flex-col gap-2" style={{ width: `calc((100% - ${(columnCount - 1) * 0.5}rem) / ${columnCount})` }}>
            {col.map(({ album: a, index: i }) => (
              <figure
                key={a.id}
                data-reveal
                style={{ "--reveal-delay": `${(i % columnCount) * 110}ms` } as React.CSSProperties}
                className="group relative overflow-hidden rounded-2xl border border-line bg-secondary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.photos[0]}
                  alt={a.title}
                  loading="lazy"
                  className="block h-auto w-full transition duration-500 group-hover:scale-105"
                />

                {/* Caption sits on the photo, over a dark fade so white text stays readable on light pictures. */}
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-4 pt-14 pb-4 text-white">
                  <div className="min-w-0">
                    <div className="truncate text-[17px] font-bold tracking-tight drop-shadow-sm">{a.title}</div>
                    <div className="truncate text-[13px] text-white/80">{a.event_date ? formatDate(a.event_date) : a.description || "By BBE"}</div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-[#f3d98a]">
                    <Images className="h-4 w-4" aria-hidden="true" /> {a.photos.length}
                  </span>
                </figcaption>

                {/* The whole cover is a button: click, tap, or focus it and press Enter to open. */}
                <button
                  type="button"
                  onClick={() => setOpen(a)}
                  aria-label={`Open album: ${a.title}, ${photoCount(a.photos.length)}`}
                  className="absolute inset-0 cursor-pointer rounded-2xl outline-none"
                />
                <span className="pointer-events-none absolute inset-0 rounded-2xl ring-0 ring-gold transition group-hover:ring-2 group-has-[:focus-visible]:ring-[3px]" />
              </figure>
            ))}
          </div>
        ))}
      </div>

      {open && <AlbumViewer album={open} onClose={() => setOpen(null)} />}

      {albums.length > INITIAL && (
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {visible < albums.length && (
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

const roundBtn =
  "absolute flex items-center justify-center rounded-full bg-black/45 transition hover:bg-black/70 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none";

/**
 * Full-screen view of one album, with a strip of thumbnails. Uses a modal <dialog>, so focus stays inside it,
 * Esc closes it, and focus returns to the cover that was clicked. Arrow keys and swipes move between photos.
 */
function AlbumViewer({ album, onClose }: { album: PublicAlbum; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const total = album.photos.length;
  const many = total > 1;
  const go = useCallback((step: number) => setIndex((i) => (i + step + total) % total), [total]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden"; // keep the page behind from scrolling
    // Don't call dialog.close() here: it fires "close", which would unmount the viewer again.
    // React removes the dialog from the page when it unmounts, which ends the modal anyway.
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  // Keep the current thumbnail in view.
  useEffect(() => {
    strip.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index]);

  return (
    <dialog
      ref={ref}
      aria-label={album.title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()} // click outside the photo
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="lightbox fixed inset-0 m-0 hidden h-full max-h-none w-full max-w-none flex-col items-center justify-center gap-4 bg-transparent p-4 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm open:flex sm:px-20"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={album.photos[index]}
        src={album.photos[index]}
        alt={`${album.title}, photo ${index + 1} of ${total}`}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || !many) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
        className={`lightbox-img min-h-0 max-w-full rounded-xl object-contain shadow-2xl ${many ? "max-h-[calc(100dvh-14rem)]" : "max-h-[calc(100dvh-9rem)]"}`}
      />

      <div className="max-w-[640px] shrink-0 text-center">
        <div className="text-[18px] font-bold tracking-tight">{album.title}</div>
        <div className="text-[13.5px] text-white/75">
          {[album.event_date && formatDate(album.event_date), many && `${index + 1} of ${total}`].filter(Boolean).join(" · ") || "By BBE"}
        </div>
        {album.description && <p className="mt-1 line-clamp-2 text-[13.5px] text-white/75">{album.description}</p>}
      </div>

      {many && (
        <div ref={strip} className="flex max-w-full shrink-0 gap-2 overflow-x-auto p-1">
          {album.photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Photo ${i + 1}`}
              aria-current={i === index}
              className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg ring-gold transition focus-visible:ring-2 focus-visible:outline-none ${
                i === index ? "ring-2" : "opacity-55 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <button type="button" onClick={onClose} aria-label="Close" autoFocus className={`${roundBtn} top-4 right-4 h-11 w-11`}>
        <X className="h-5 w-5" />
      </button>
      {many && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${roundBtn} top-1/2 left-2 h-12 w-12 -translate-y-1/2 sm:left-5`}>
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${roundBtn} top-1/2 right-2 h-12 w-12 -translate-y-1/2 sm:right-5`}>
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}
    </dialog>
  );
}
