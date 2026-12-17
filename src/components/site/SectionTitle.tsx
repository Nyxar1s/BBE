export function SectionTitle({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <div data-reveal className="mx-auto mb-10 max-w-[640px] text-center">
      {eyebrow && <span className="text-[12px] font-bold tracking-[0.2em] text-gold uppercase">{eyebrow}</span>}
      <h2 className="mt-2 font-sans text-[30px] leading-tight font-extrabold tracking-tight sm:text-[36px]">{title}</h2>
      {text && <p className="mt-3 text-[15.5px] text-muted">{text}</p>}
    </div>
  );
}
