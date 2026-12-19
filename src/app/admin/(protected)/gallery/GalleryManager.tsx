"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createAlbum, deleteAlbum, deletePhoto, updateAlbum } from "@/app/admin/actions";
import { Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import type { Album, GalleryPhoto } from "@/lib/types";
import { AlbumFieldset } from "./AlbumFieldset";
import { ManageAlbum } from "./ManageAlbum";
import { dangerBtn, errorText, outlineBtn, photoCount, uploadSummary, validFiles, type ActionResult, type Notify } from "./shared";
import { ACCEPTED, MAX_PHOTOS, discardFiles, uploadFiles } from "./upload";

export function GalleryManager({ albums, photos }: { albums: Album[]; photos: GalleryPhoto[] }) {
  const router = useRouter();
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const [filter, setFilter] = useState<"" | "pub" | "draft">("");
  const [managing, setManaging] = useState<string | null>(null);
  // Deleted albums and photos disappear right away, and come back only if the delete fails.
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const notify: Notify = (text, error) => setToast({ text, error });

  async function remove(id: string, action: (id: string) => Promise<ActionResult>, done: string) {
    setRemoved((s) => new Set(s).add(id));
    let error = "";
    try {
      const res = await action(id);
      if (!res.ok) error = res.error;
    } catch (err) {
      error = errorText(err);
    }
    if (error) {
      setRemoved((s) => new Set([...s].filter((x) => x !== id)));
      return notify(`Couldn't delete: ${error}`, true);
    }
    notify(done);
    router.refresh();
  }

  const removePhoto = (p: GalleryPhoto) => {
    if (confirm("Delete this photo? It's removed from the website right away and can't be undone.")) {
      void remove(p.id, deletePhoto, "Photo deleted.");
    }
  };
  const removeAlbum = (a: Album, count: number) => {
    if (confirm(`Delete "${a.title}" and its ${photoCount(count)}? It's removed from the website right away and can't be undone.`)) {
      void remove(a.id, deleteAlbum, "Album deleted.");
    }
  };

  const livePhotos = photos.filter((p) => !removed.has(p.id));
  const photosOf = (id: string) => livePhotos.filter((p) => p.album_id === id);
  const loose = livePhotos.filter((p) => !p.album_id);
  const liveAlbums = albums.filter((a) => !removed.has(a.id));
  const shown = liveAlbums.filter((a) => !filter || (filter === "pub" ? a.is_published : !a.is_published));
  const current = liveAlbums.find((a) => a.id === managing);

  const toastBox = toast && (
    <div
      role="status"
      className={`fixed right-5 bottom-5 z-[300] max-w-[calc(100vw-40px)] rounded-lg border border-line bg-surface px-4 py-3 font-medium shadow-xl ${
        toast.error ? "text-danger" : "text-fg"
      }`}
    >
      {toast.text}
    </div>
  );

  return (
    <>
      <NewAlbum notify={notify} />

      <Panel
        className="mt-6"
        title="Albums"
        action={
          <select aria-label="Filter albums" className="field w-auto" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="">All albums</option>
            <option value="pub">Published</option>
            <option value="draft">Not published</option>
          </select>
        }
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4 p-5">
          {shown.map((a) => (
            <AlbumCard
              key={a.id}
              album={a}
              photos={photosOf(a.id)}
              notify={notify}
              onManage={() => setManaging(a.id)}
              onDelete={() => removeAlbum(a, photosOf(a.id).length)}
            />
          ))}
          {!shown.length && (
            <p className="col-span-full py-8 text-center text-muted">
              {liveAlbums.length
                ? "No albums match this filter."
                : "No albums yet. Create your first one above. Until you publish one, the website shows its built-in sample photos."}
            </p>
          )}
        </div>
      </Panel>

      {loose.length > 0 && (
        <Panel className="mt-6" title="Photos without an album">
          <p className="px-5 pt-4 text-sm text-muted">
            The website groups these by caption. To move them into albums, run migration 004 again in Supabase.
          </p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3 p-5">
            {loose.map((p) => (
              <div key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image_url} alt={p.caption} loading="lazy" className="aspect-square w-full rounded-lg bg-secondary object-contain" />
                <div className="my-1.5 truncate text-[13px]">{p.caption}</div>
                <button type="button" className={dangerBtn} onClick={() => removePhoto(p)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* An open dialog covers the rest of the page, so messages have to appear inside it. */}
      {current ? (
        <ManageAlbum
          key={current.id}
          album={current}
          photos={photosOf(current.id)}
          notify={notify}
          onDeletePhoto={removePhoto}
          onClose={() => setManaging(null)}
        >
          {toastBox}
        </ManageAlbum>
      ) : (
        toastBox
      )}
    </>
  );
}

/* ---------------- Create an album ---------------- */

type Picked = { key: string; file: File; url: string };

function NewAlbum({ notify }: { notify: Notify }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Picked[]>([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [publish, setPublish] = useState(true);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const busy = progress !== null;

  // Free the previews' memory when leaving the page.
  const latest = useRef(picked);
  useEffect(() => {
    latest.current = picked;
  }, [picked]);
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function add(list: FileList | null) {
    const files = validFiles(list, MAX_PHOTOS - picked.length, notify);
    setPicked((prev) => [...prev, ...files.map((file) => ({ key: crypto.randomUUID(), file, url: URL.createObjectURL(file) }))]);
  }

  function drop(p: Picked) {
    URL.revokeObjectURL(p.url);
    setPicked((prev) => prev.filter((x) => x.key !== p.key));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!picked.length) return notify("Choose at least one photo.", true);
    setProgress(0);
    try {
      const { paths, failed } = await uploadFiles(picked.map((p) => p.file), setProgress);
      const res = await createAlbum({ title, description, event_date: date, is_published: publish }, paths);
      if (!res.ok) {
        await discardFiles(paths);
        throw new Error(res.error);
      }
      notify(uploadSummary(`Album created with ${photoCount(paths.length)}${publish ? "" : " (not published yet)"}.`, failed), failed.length > 0);
      picked.forEach((p) => URL.revokeObjectURL(p.url));
      setPicked([]);
      setTitle("");
      setDate("");
      setDescription("");
      setPublish(true);
      router.refresh();
    } catch (err) {
      notify(`Couldn't create the album: ${errorText(err)}`, true);
    } finally {
      setProgress(null);
    }
  }

  return (
    <Panel title="New album">
      <form onSubmit={submit} className="grid gap-6 p-5 lg:grid-cols-2">
        <div className="min-w-0">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              if (!busy) add(e.dataTransfer.files);
            }}
            className={`relative flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-4 text-center text-muted transition focus-within:border-gold hover:border-gold hover:bg-gold/5 ${
              drag ? "border-gold bg-gold/10" : "border-gold/35"
            }`}
          >
            <input
              type="file"
              multiple
              accept={ACCEPTED.join(",")}
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                add(e.target.files);
                e.target.value = ""; // lets the same file be picked again
              }}
            />
            <strong className="text-fg">{picked.length ? "Add more photos" : "Choose photos"}</strong>
            <span className="text-sm">Select several at once, or drag them here (JPG, PNG, WebP)</span>
          </label>
          {picked.length > 0 && (
            <>
              <p className="mt-3 text-sm text-muted">{photoCount(picked.length)} selected. The first one is the cover.</p>
              <ul className="mt-2 grid max-h-[260px] grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2 overflow-y-auto">
                {picked.map((p) => (
                  <li key={p.key} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.file.name} className="aspect-square w-full rounded-lg bg-secondary object-cover" />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => drop(p)}
                      aria-label={`Remove ${p.file.name}`}
                      className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div>
          <AlbumFieldset {...{ title, setTitle, date, setDate, description, setDescription, publish, setPublish }} />
          <button type="submit" className="btn-gold rounded-md" disabled={busy}>
            {progress === null ? "Create album" : progress < picked.length ? `Uploading ${progress} of ${picked.length}…` : "Saving album…"}
          </button>
        </div>
      </form>
    </Panel>
  );
}

/* ---------------- Album list ---------------- */

function AlbumCard({
  album: a,
  photos,
  notify,
  onManage,
  onDelete,
}: {
  album: Album;
  photos: GalleryPhoto[];
  notify: Notify;
  onManage: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const cover = photos.find((p) => p.is_published) ?? photos[0];

  return (
    <div className={`lux-card flex flex-col overflow-hidden ${pending ? "opacity-60" : ""}`}>
      <div className="relative aspect-[4/3] bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover && <img src={cover.image_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain" />}
        <span
          className={`absolute top-2.5 left-2.5 rounded-full border bg-black/70 px-2.5 py-0.5 text-xs font-bold ${
            a.is_published ? "border-[#f3d98a]/50 text-[#f3d98a]" : "border-white/30 text-white"
          }`}
        >
          {a.is_published ? "Published" : "Not published"}
        </span>
      </div>
      <div className="flex-1 px-3.5 py-3">
        <div className="font-serif text-[17px] break-words text-gold">{a.title}</div>
        <div className="mt-0.5 text-[13px] text-muted">
          {photoCount(photos.length)}, {a.event_date ? formatDate(a.event_date) : "no date"}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5 px-3.5 pb-3.5">
        <button type="button" className={outlineBtn} disabled={pending} onClick={onManage}>
          Open
        </button>
        <button
          type="button"
          className={outlineBtn}
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await updateAlbum(a.id, { is_published: !a.is_published });
              if (!res.ok) return notify(res.error, true);
              notify(a.is_published ? "Album removed from the website." : "Album published to the website.");
              router.refresh();
            })
          }
        >
          {a.is_published ? "Unpublish" : "Publish"}
        </button>
        <button type="button" className={dangerBtn} disabled={pending} onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
