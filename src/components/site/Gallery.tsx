"use client";

import { useState, useSyncExternalStore } from "react";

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

                <span className="pointer-events-none absolute inset-0 rounded-2xl ring-0 ring-gold transition group-hover:ring-2" />
              </figure>
            ))}
          </div>
        ))}
      </div>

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
