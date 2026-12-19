import "server-only";
import { SAMPLE_PHOTOS } from "@/lib/content";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import type { Album, GalleryPhoto, PublicAlbum } from "@/lib/types";

/** Photos with no album are grouped by caption, e.g. before migration 004 has been run. */
function groupByCaption(photos: GalleryPhoto[]): PublicAlbum[] {
  const groups = new Map<string, PublicAlbum>();
  for (const p of photos) {
    const album = groups.get(p.caption) ?? { id: p.id, title: p.caption, description: p.description, event_date: null, photos: [] };
    album.photos.push(p.image_url);
    groups.set(p.caption, album);
  }
  return [...groups.values()];
}

const samples = (): PublicAlbum[] =>
  SAMPLE_PHOTOS.map((p, i) => ({ id: `sample-${i}`, title: p.caption, description: p.description, event_date: null, photos: [p.image_url] }));

/** Published albums for the public website. The first photo of each is its cover. */
export async function getPublishedAlbums(): Promise<PublicAlbum[]> {
  if (!isSupabaseConfigured) return samples();
  const db = createPublicClient();
  const [photosRes, albumsRes] = await Promise.all([
    db.from("gallery").select("*").eq("is_published", true).order("sort_order", { ascending: true }).order("uploaded_at", { ascending: false }),
    db.from("albums").select("*").eq("is_published", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
  ]);
  if (photosRes.error) console.error("Gallery load failed:", photosRes.error.message.slice(0, 300));
  if (albumsRes.error) console.warn("Albums not available: run supabase/migrations/004_albums_and_packages.sql");

  const photos = (photosRes.data ?? []) as GalleryPhoto[];
  const albums = ((albumsRes.data ?? []) as Album[])
    .map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      event_date: a.event_date,
      photos: photos.filter((p) => p.album_id === a.id).map((p) => p.image_url),
    }))
    .filter((a) => a.photos.length);

  const all = [...albums, ...groupByCaption(photos.filter((p) => !p.album_id))];
  return all.length ? all : samples();
}
