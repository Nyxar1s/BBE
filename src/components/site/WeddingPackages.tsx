import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { darkBtn } from "@/components/site/ServiceCards";
import { WEDDING_PACKAGES } from "@/lib/content";
import { revealDelay } from "@/lib/reveal";
import { bookingHref } from "@/lib/services";

/** Basic and Premium wedding packages with everything they include. */
export function WeddingPackages() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {WEDDING_PACKAGES.map((p, i) => (
        <article key={p.name} data-reveal style={revealDelay(i, 2)} className="lux-card flex flex-col p-6">
          <h3 className="font-sans text-[22px] font-extrabold tracking-tight">{p.name}</h3>
          <div className="mt-1 text-[26px] leading-tight font-extrabold text-gold-strong">₱{p.price}</div>
          <p className="mt-2 text-[14.5px] text-muted">{p.summary}</p>

          <div className="mt-5 flex-1 space-y-5 border-t border-line pt-5">
            {p.groups.map((g) => (
              <div key={g.title}>
                <h4 className="mb-1.5 font-sans text-[14px] font-bold">{g.title}</h4>
                <ul className="space-y-1">
                  {g.items.map((item) => (
                    <li key={item} className="flex gap-2 text-[13.5px] text-fg/85">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <Link href={bookingHref(p.name)} className={`${darkBtn} mt-6 w-full`}>
            Book {p.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </article>
      ))}
    </div>
  );
}
