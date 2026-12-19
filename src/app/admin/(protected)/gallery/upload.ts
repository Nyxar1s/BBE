import { getBrowserClient } from "@/lib/supabase/client";

export const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTOS = 100; // per upload
const MAX_SIDE = 2000;
const AT_ONCE = 3;

/** Shrinks large photos before upload (max 2000px on the long side, JPEG). */
async function prepareImage(file: File): Promise<{ blob: Blob; ext: string; type: string }> {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return { blob: file, ext, type: file.type };
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.86));
    return blob ? { blob, ext: "jpg", type: "image/jpeg" } : { blob: file, ext, type: file.type };
  } catch {
    return { blob: file, ext, type: file.type };
  }
}

/**
 * Uploads every file, a few at a time, and returns the stored paths in the same order.
 * Files that fail are named in `failed`; it only throws when none could be uploaded.
 */
export async function uploadFiles(files: File[], onProgress: (done: number) => void) {
  const bucket = getBrowserClient().storage.from("gallery");
  const results: (string | null)[] = new Array(files.length).fill(null);
  const errors: string[] = [];
  let next = 0;
  let done = 0;

  const worker = async () => {
    while (next < files.length) {
      const i = next++;
      try {
        const img = await prepareImage(files[i]);
        const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${img.ext}`;
        const { error } = await bucket.upload(path, img.blob, { contentType: img.type, cacheControl: "31536000" });
        if (error) throw error;
        results[i] = path;
      } catch (err) {
        errors.push(err instanceof Error ? err.message : "unknown error");
      }
      onProgress(++done);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));

  const paths = results.filter((p): p is string => p !== null);
  if (!paths.length) throw new Error(errors[0] ?? "no photos were uploaded");
  return { paths, failed: files.filter((_, i) => results[i] === null).map((f) => f.name) };
}

/** Removes uploaded files that didn't end up in an album. */
export async function discardFiles(paths: string[]) {
  await getBrowserClient().storage.from("gallery").remove(paths);
}
