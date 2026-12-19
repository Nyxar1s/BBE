import { ArrowRight, CalendarCheck, Handshake, MessageCircleHeart, Search, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Gallery } from "@/components/site/Gallery";
import { ScrollReveal } from "@/components/site/ScrollReveal";
import { SectionTitle } from "@/components/site/SectionTitle";
import { darkBtn } from "@/components/site/ServiceCards";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { HERO_IMAGE, PROCESS_STEPS, SERVICES } from "@/lib/content";
import { getPublishedAlbums } from "@/lib/gallery";
import { revealDelay } from "@/lib/reveal";

// Always load the gallery fresh, so a deleted or unpublished photo is gone on the very next visit.
export const dynamic = "force-dynamic";

const STEP_ICONS: LucideIcon[] = [Search, MessageCircleHeart, Handshake, CalendarCheck];

export default async function HomePage() {
  const albums = await getPublishedAlbums();

  return (
    <div className="min-h-screen bg-bg text-fg">
      <ScrollReveal />
      <SiteNav />

      <main>
        {/* ---------------- HERO ---------------- */}
        <section id="home" className="relative">
          <div className="relative isolate flex min-h-[500px] items-center justify-center overflow-hidden px-4 py-20 text-center sm:min-h-[580px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_IMAGE} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/45 to-black/65" />
            <div className="max-w-[780px] text-white">
              <h1 className="font-sans text-[38px] leading-[1.1] font-extrabold tracking-tight drop-shadow-sm sm:text-[56px]">
                Plan Weddings, Debuts &amp; Celebrations <span className="text-[#f0d27a]">with Ease</span>
              </h1>
              <p className="mx-auto mt-4 max-w-[560px] text-[16px] text-white/85">
                From planning to the final celebration, we help couples create an event that feels truly theirs.
              </p>
              <Link
                href="/services"
                className="mt-8 inline-flex rounded-full border-2 border-white/80 px-7 py-2.5 text-sm font-semibold text-white transition hover:border-[#f0d27a] hover:bg-white/10"
              >
                Explore Services
              </Link>
            </div>
          </div>
        </section>

        {/* ---------------- 1. PORTFOLIO ---------------- */}
        <section id="gallery" className="mx-auto max-w-[1100px] px-4 py-20 sm:px-6">
          <SectionTitle eyebrow="Portfolio" title="Our Previous Events" text="Open an album to see the celebrations we have helped create." />
          <Gallery albums={albums} />
        </section>

        {/* ---------------- 2. HOW IT WORKS ---------------- */}
        <section id="process" className="bg-secondary py-20">
          <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
            <SectionTitle eyebrow="The Process" title="How It Works" text="A simple way to start planning your event." />
            <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((s, i) => {
                const Icon = STEP_ICONS[i];
                return (
                  <li key={s.title} data-reveal style={revealDelay(i)} className="lux-card p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/12 text-gold ring-1 ring-gold/40">
                        <Icon className="h-5 w-5" strokeWidth={1.7} />
                      </span>
                      <span className="text-[32px] leading-none font-extrabold text-gold/25">0{i + 1}</span>
                    </div>
                    <h3 className="mt-4 font-sans text-[18px] font-bold">{s.title}</h3>
                    <p className="mt-1 text-[14px] text-muted">{s.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ---------------- 3. SERVICES (summary; full details on /services) ---------------- */}
        <section className="mx-auto max-w-[1100px] px-4 py-20 sm:px-6">
          <SectionTitle eyebrow="What We Offer" title="Choose Your Service" text="Three ways to work with us, plus complete wedding packages." />
          <div className="grid gap-5 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <Link
                key={s.name}
                href="/services"
                data-reveal
                style={revealDelay(i, 2)}
                className="lux-card group flex flex-col justify-between gap-4 p-6 transition hover:border-gold/60"
              >
                <div>
                  <span className="text-[11px] font-bold tracking-[0.14em] text-gold uppercase">{s.subtitle}</span>
                  <h3 className="mt-1 font-sans text-[20px] font-extrabold tracking-tight">{s.name}</h3>
                  <p className="mt-1 text-[14px] text-muted">{s.summary}</p>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[20px] leading-none font-extrabold text-gold-strong">{s.price ? `₱${s.price}` : "Custom"}</span>
                  <span className="text-[12px] text-muted">{s.price ? "starting price" : "price on request"}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/services" className={darkBtn}>
              See services and wedding packages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
