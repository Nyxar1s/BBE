import { requireAdmin } from "@/lib/auth";
import type { Album, GalleryPhoto } from "@/lib/types";
import { GalleryManager } from "./GalleryManager";

export default async function GalleryPage() {
  const { supabase } = await requireAdmin();
  const [albums, photos] = await Promise.all([
    supabase.from("albums").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.from("gallery").select("*").order("sort_order", { ascending: true }).order("uploaded_at", { ascending: false }),
  ]);

  // The albums table doesn't exist yet.
  if (albums.error && ["PGRST205", "42P01"].includes(albums.error.code)) {
    return (
      <div role="alert" className="lux-panel p-6">
        <h2 className="text-lg font-bold">Albums need a database update</h2>
        <p className="mt-2 max-w-[640px] text-muted">
          In Supabase, open <strong className="text-fg">SQL Editor</strong>, paste in all of{" "}
          <code className="text-fg">supabase/migrations/004_albums_and_packages.sql</code>, and run it once. Your existing photos will be
          grouped into albums by caption. Then refresh this page.
        </p>
      </div>
    );
  }

  const error = albums.error ?? photos.error;
  return (
    <>
      {error && <p className="mb-4 text-danger">Couldn&apos;t load the gallery: {error.message}</p>}
      <GalleryManager albums={(albums.data ?? []) as Album[]} photos={(photos.data ?? []) as GalleryPhoto[]} />
    </>
  );
}
