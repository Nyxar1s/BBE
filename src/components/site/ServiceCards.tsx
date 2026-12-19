import { ArrowRight, Check, Users } from "lucide-react";
import Link from "next/link";
import { SERVICES } from "@/lib/content";
import { revealDelay } from "@/lib/reveal";
import { bookingHref } from "@/lib/services";

export const darkBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-fg px-5 py-3 text-sm font-semibold text-bg transition hover:bg-gold hover:text-ink dark:bg-gold dark:text-ink dark:hover:bg-gold-strong";

/** The three service cards, with what's included and a booking button. */
export function ServiceCards() {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map((s, i) => (
        <article key={s.name} data-reveal style={revealDelay(i, 2)} className="lux-card flex flex-col overflow-hidden">
          <div className="relative aspect-[16/10] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt={`${s.name} event`} loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute top-4 left-4 mr-4 rounded-2xl bg-black/60 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#f3d98a] uppercase backdrop-blur-sm">
              {s.subtitle}
            </span>
          </div>
          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-sans text-[22px] font-extrabold tracking-tight">{s.name}</h3>
              <div className="text-right">
                <div className="text-[22px] leading-none font-extrabold whitespace-nowrap text-gold-strong">{s.price ? `₱${s.price}` : "Custom"}</div>
                <div className="mt-1 text-[11px] whitespace-nowrap text-muted">{s.price ? "starting price" : "price on request"}</div>
              </div>
            </div>
            <p className="mt-2 text-[14.5px] text-muted">{s.summary}</p>
            {s.weddingDay.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-[12.5px] text-muted">
                <Users className="h-4 w-4 shrink-0 text-gold" />
                Head coordinator with 5–7 assistants on the day
              </div>
            )}

            {/* Always shown in full; flex-1 lets it fill the card so both "Book" buttons line up. */}
            <div className="mt-5 flex-1 rounded-xl border border-gold/35 bg-gold/[0.04] text-left">
              <h4 className="border-b border-gold/25 px-4 py-3 text-[13px] font-semibold">{s.price ? "What's included" : "How it works"}</h4>
              <div className="space-y-4 px-4 pt-3 pb-4">
                <p className="text-[13.5px] text-muted">
                  {s.lead}
                  {s.leadStrong && (
                    <>
                      {" "}
                      <strong className="text-fg">{s.leadStrong}</strong>.
                    </>
                  )}
                </p>
                {(
                  [
                    [s.planningLabel, s.planning],
                    ["On your wedding day", s.weddingDay],
                    ["Suppliers to choose from", s.suppliers ?? []],
                  ] as const
                ).filter(([, items]) => items.length).map(([label, items]) => (
                  <div key={label}>
                    <span className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-gold uppercase">{label}</span>
                    <ul className="space-y-1">
                      {items.map((item) => (
                        <li key={item} className="flex gap-2 text-[13.5px] text-fg/85">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <Link href={bookingHref(s.name)} className={`${darkBtn} mt-6 w-full`}>
              Book {s.name} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
