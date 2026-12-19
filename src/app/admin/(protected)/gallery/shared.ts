import { ACCEPTED } from "./upload";

export const outlineBtn = "btn btn-sm rounded-md border border-gold/50 text-gold hover:bg-gold/10";
export const dangerBtn = "btn btn-sm rounded-md border border-danger/50 text-danger hover:bg-danger-soft";

export type ActionResult = { ok: true } | { ok: false; error: string };
export type Notify = (text: string, error?: boolean) => void;

export const photoCount = (n: number) => `${n} ${n === 1 ? "photo" : "photos"}`;
export const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

/** Adds the names of photos that couldn't be uploaded to a success message. */
export function uploadSummary(done: string, failed: string[]): string {
  if (!failed.length) return done;
  const names = failed.slice(0, 3).join(", ") + (failed.length > 3 ? ` and ${failed.length - 3} more` : "");
  return `${done} Couldn't upload ${names}. Open the album to add them again.`;
}

/** Keeps the photos we accept, up to the limit, and says what was left out. */
export function validFiles(list: FileList | null, limit: number, notify: Notify): File[] {
  const all = [...(list ?? [])];
  const ok = all.filter((f) => ACCEPTED.includes(f.type));
  const kept = ok.slice(0, limit);
  if (ok.length < all.length) notify(`Skipped ${all.length - ok.length} of ${all.length} files. Only JPG, PNG and WebP photos can be added.`, true);
  else if (kept.length < ok.length) notify(`Only ${photoCount(kept.length)} added, because 100 is the most per upload. You can add more to the album afterwards.`, true);
  return kept;
}
