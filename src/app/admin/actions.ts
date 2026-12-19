"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { SUPABASE_URL } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { isStatus, type BookingStatus } from "@/lib/types";

type Result = { ok: true } | { ok: false; error: string };

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ---------------- Bookings ---------------- */

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!isStatus(status) || !z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid request." };

  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin", "layout");
  return { ok: true };
}

/* ---------------- Gallery ---------------- */

const PUBLIC_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/gallery/`;

const AlbumFields = z.object({
  title: z.string().trim().min(1, "Add an album title.").max(120),
  description: z.string().trim().max(1000).transform((v) => v || null),
  event_date: z.union([z.literal(""), z.string().date("Please choose a valid date.")]).transform((v) => v || null),
  is_published: z.boolean(),
});
const AlbumChanges = AlbumFields.extend({ sort_order: z.number().int().min(-100000).max(100000) }).partial();

const Id = z.string().uuid();
const Paths = z
  .array(z.string().regex(/^[\w/-]+\.(jpg|png|webp)$/).max(300))
  .min(1, "Add at least one photo.")
  .max(100);

type Admin = Awaited<ReturnType<typeof requireAdmin>>;

/** Adds uploaded files to an album, after the photos already in it. */
async function insertPhotos({ supabase, user }: Admin, album: { id: string; title: string }, paths: string[]) {
  const { data: last } = await supabase
    .from("gallery")
    .select("sort_order")
    .eq("album_id", album.id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const start = last ? last.sort_order + 1 : 0;
  return supabase.from("gallery").insert(
    paths.map((storage_path, i) => ({
      album_id: album.id,
      caption: album.title,
      storage_path,
      image_url: PUBLIC_PREFIX + storage_path.split("/").map(encodeURIComponent).join("/"),
      is_published: true, // the album decides whether the public can see it
      sort_order: start + i,
      uploaded_by: user.id,
    })),
  );
}

/** Creates an album from files the browser has already uploaded to Supabase Storage. */
export async function createAlbum(input: z.input<typeof AlbumFields>, paths: string[]): Promise<Result> {
  const admin = await requireAdmin();
  const fields = AlbumFields.safeParse(input);
  const files = Paths.safeParse(paths);
  if (!fields.success) return { ok: false, error: fields.error.issues[0].message };
  if (!files.success) return { ok: false, error: files.error.issues[0].message };

  const { supabase } = admin;
  const { data: album, error } = await supabase.from("albums").insert(fields.data).select("id, title").single();
  if (error) return { ok: false, error: error.message };

  const { error: photoError } = await insertPhotos(admin, album, files.data);
  if (photoError) {
    await supabase.from("albums").delete().eq("id", album.id);
    return { ok: false, error: photoError.message };
  }

  refreshGallery();
  return { ok: true };
}

export async function addPhotos(albumId: string, paths: string[]): Promise<Result> {
  const admin = await requireAdmin();
  const files = Paths.safeParse(paths);
  if (!Id.safeParse(albumId).success || !files.success) return { ok: false, error: "Invalid request." };

  const { data: album } = await admin.supabase.from("albums").select("id, title").eq("id", albumId).maybeSingle();
  if (!album) return { ok: false, error: "Album not found." };
  const { error } = await insertPhotos(admin, album, files.data);
  if (error) return { ok: false, error: error.message };

  refreshGallery();
  return { ok: true };
}

export async function updateAlbum(id: string, changes: z.input<typeof AlbumChanges>): Promise<Result> {
  const { supabase } = await requireAdmin();
  const parsed = AlbumChanges.safeParse(changes);
  if (!Id.safeParse(id).success) return { ok: false, error: "Invalid request." };
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const { error } = await supabase.from("albums").update(parsed.data).eq("id", id);
  if (error) return { ok: false, error: error.message };

  refreshGallery();
  return { ok: true };
}

/** Deletes an album, its photos, and their files. */
export async function deleteAlbum(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!Id.safeParse(id).success) return { ok: false, error: "Invalid request." };

  const { data: photos, error: readError } = await supabase.from("gallery").select("storage_path").eq("album_id", id);
  if (readError) return { ok: false, error: readError.message };
  const { error } = await supabase.from("albums").delete().eq("id", id); // its photo rows go with it
  if (error) return { ok: false, error: error.message };
  await removeFiles(supabase, photos.map((p) => p.storage_path));

  refreshGallery();
  return { ok: true };
}

/** Shows or hides one photo inside its album. */
export async function setPhotoShown(id: string, shown: boolean): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!Id.safeParse(id).success || typeof shown !== "boolean") return { ok: false, error: "Invalid request." };
  const { error } = await supabase.from("gallery").update({ is_published: shown }).eq("id", id);
  if (error) return { ok: false, error: error.message };

  refreshGallery();
  return { ok: true };
}

/** The first photo of an album is its cover, so this moves the photo to the front. */
export async function makeCover(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!Id.safeParse(id).success) return { ok: false, error: "Invalid request." };
  const { data: photo } = await supabase.from("gallery").select("album_id").eq("id", id).maybeSingle();
  if (!photo?.album_id) return { ok: false, error: "Photo not found." };

  const { data: first, error: readError } = await supabase
    .from("gallery")
    .select("sort_order")
    .eq("album_id", photo.album_id)
    .order("sort_order", { ascending: true })
    .limit(1)
    .single();
  if (readError) return { ok: false, error: readError.message };
  const { error } = await supabase
    .from("gallery")
    .update({ sort_order: first.sort_order - 1, is_published: true })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };

  refreshGallery();
  return { ok: true };
}

export async function deletePhoto(id: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  if (!Id.safeParse(id).success) return { ok: false, error: "Invalid request." };
  const { data: photo, error } = await supabase.from("gallery").delete().eq("id", id).select("storage_path").maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!photo) return { ok: false, error: "Photo not found." };
  await removeFiles(supabase, [photo.storage_path]);

  refreshGallery();
  return { ok: true };
}

/** The photos are already off the website by now, so a leftover file is logged rather than reported as a failure. */
async function removeFiles(supabase: Admin["supabase"], paths: string[]) {
  if (!paths.length) return;
  const { error } = await supabase.storage.from("gallery").remove(paths);
  if (error) console.error("Couldn't remove photo files from storage:", error.message);
}

function refreshGallery() {
  revalidatePath("/"); // public site
  revalidatePath("/admin/gallery");
}
