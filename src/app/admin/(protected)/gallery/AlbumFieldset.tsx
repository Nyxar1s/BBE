/** The album details shared by "New album" and the album editor. */
export function AlbumFieldset(p: {
  title: string;
  setTitle: (v: string) => void;
  date: string;
  setDate: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  publish: boolean;
  setPublish: (v: boolean) => void;
}) {
  const optional = <small className="font-normal text-muted">(optional)</small>;
  return (
    <>
      <label className="mb-4 block">
        <span className="label">Album title</span>
        <input
          className="field"
          required
          maxLength={120}
          value={p.title}
          onChange={(e) => p.setTitle(e.target.value)}
          placeholder="e.g. Garden Reception"
        />
      </label>
      <label className="mb-4 block">
        <span className="label">Event date {optional}</span>
        <input type="date" className="field" value={p.date} onChange={(e) => p.setDate(e.target.value)} />
      </label>
      <label className="mb-4 block">
        <span className="label">Description {optional}</span>
        <textarea
          className="field min-h-[80px]"
          maxLength={1000}
          value={p.description}
          onChange={(e) => p.setDescription(e.target.value)}
          placeholder="Venue, theme, or a note about the event"
        />
      </label>
      <label className="mb-4 flex cursor-pointer items-center gap-2.5 font-medium">
        <input type="checkbox" className="h-[18px] w-[18px] accent-gold" checked={p.publish} onChange={(e) => p.setPublish(e.target.checked)} />
        Show this album on the website
      </label>
    </>
  );
}
