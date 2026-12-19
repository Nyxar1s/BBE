"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { addPhotos, makeCover, setPhotoShown, updateAlbum } from "@/app/admin/actions";
import type { Album, GalleryPhoto } from "@/lib/types";
import { AlbumFieldset } from "./AlbumFieldset";
import { dangerBtn, errorText, outlineBtn, photoCount, uploadSummary, validFiles, type ActionResult, type Notify } from "./shared";
import { ACCEPTED, MAX_PHOTOS, discardFiles, uploadFiles } from "./upload";

/** One album, opened: edit its details, and add, hide, delete or reorder its photos. */
export function ManageAlbum({
  album,
  photos,
  notify,
  onDeletePhoto,
  onClose,
  children,
}: {
  album: Album;
  photos: GalleryPhoto[];
  notify: Notify;
  onDeletePhoto: (p: GalleryPhoto) => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(album.title);
  const [date, setDate] = useState(album.event_date ?? "");
  const [description, setDescription] = useState(album.description ?? "");
  const [publish, setPublish] = useState(album.is_published);
  const [order, setOrder] = useState(String(album.sort_order));
  const [upload, setUpload] = useState<{ done: number; total: number } | null>(null);
  const [pending, start] = useTransition();
  const coverId = photos.find((p) => p.is_published)?.id;

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  function run(action: () => Promise<ActionResult>, done: string) {
    start(async () => {
      const res = await action();
      notify(res.ok ? done : res.error, !res.ok);
      if (res.ok) router.refresh();
    });
  }

  async function add(list: FileList | null) {
    const files = validFiles(list, MAX_PHOTOS, notify);
    if (!files.length) return;
    setUpload({ done: 0, total: files.length });
    try {
      const { paths, failed } = await uploadFiles(files, (done) => setUpload({ done, total: files.length }));
      const res = await addPhotos(album.id, paths);
      if (!res.ok) {
        await discardFiles(paths);
        throw new Error(res.error);
      }
      notify(uploadSummary(`Added ${photoCount(paths.length)}.`, failed), failed.length > 0);
      router.refresh();
    } catch (err) {
      notify(`Couldn't add the photos: ${errorText(err)}`, true);
    } finally {
      setUpload(null);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="manage-album-title"
      onCancel={(e) => {
        // Esc in the file picker also lands here, and an upload shouldn't be interrupted.
        if (e.target !== e.currentTarget) return;
        if (upload) e.preventDefault();
      }}
      onClose={onClose}
      className="lux-panel m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-[960px] overflow-y-auto p-6 text-fg backdrop:bg-black/75"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <h2 id="manage-album-title" className="gold-text min-w-0 text-2xl break-words">
          {album.title}
        </h2>
        <button type="button" className={outlineBtn} disabled={!!upload} onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>

      <div className="grid gap-8 md:grid-cols-[280px_1fr]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () => updateAlbum(album.id, { title, description, event_date: date, is_published: publish, sort_order: parseInt(order, 10) || 0 }),
              "Album saved.",
            );
          }}
        >
          <AlbumFieldset {...{ title, setTitle, date, setDate, description, setDescription, publish, setPublish }} />
          <label className="mb-5 block">
            <span className="label">
              Display order <small className="font-normal text-muted">(lower numbers show first)</small>
            </span>
            <input type="number" step={1} className="field" value={order} onChange={(e) => setOrder(e.target.value)} />
          </label>
          <button type="submit" className="btn-gold rounded-md" disabled={pending}>
            {pending ? "Saving…" : "Save details"}
          </button>
        </form>

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-sans text-[16px] font-bold">{photoCount(photos.length)}</h3>
            <label className={`${outlineBtn} relative cursor-pointer focus-within:ring-2 focus-within:ring-gold`}>
              {upload ? `Uploading ${upload.done} of ${upload.total}…` : "Add photos"}
              <input
                type="file"
                multiple
                accept={ACCEPTED.join(",")}
                className="sr-only"
                disabled={!!upload}
                onChange={(e) => {
                  void add(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
            {photos.map((p, i) => (
              <li key={p.id}>
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image_url}
                    alt={`Photo ${i + 1}`}
                    loading="lazy"
                    className={`aspect-square w-full rounded-lg bg-secondary object-contain ${p.is_published ? "" : "opacity-40"}`}
                  />
                  {(p.id === coverId || !p.is_published) && (
                    <span className="absolute top-2 left-2 rounded-full bg-black/75 px-2 py-0.5 text-xs font-bold text-white">
                      {p.is_published ? "Cover" : "Hidden"}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.id !== coverId && (
                    <button type="button" className={outlineBtn} disabled={pending} onClick={() => run(() => makeCover(p.id), "Cover changed.")}>
                      Set as cover
                    </button>
                  )}
                  <button
                    type="button"
                    className={outlineBtn}
                    disabled={pending}
                    onClick={() => run(() => setPhotoShown(p.id, !p.is_published), p.is_published ? "Photo hidden." : "Photo shown.")}
                  >
                    {p.is_published ? "Hide" : "Show"}
                  </button>
                  <button type="button" className={dangerBtn} disabled={pending} onClick={() => onDeletePhoto(p)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {!photos.length && <p className="py-8 text-center text-muted">This album is empty, so it isn&apos;t shown on the website.</p>}
        </div>
      </div>
      {children}
    </dialog>
  );
}
