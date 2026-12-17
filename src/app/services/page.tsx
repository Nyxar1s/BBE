import type { Metadata } from "next";
import Link from "next/link";
import { ScrollReveal } from "@/components/site/ScrollReveal";
import { ServiceCards } from "@/components/site/ServiceCards";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";

export const metadata: Metadata = {
  title: "Services | BBE",
  description: "BBE's Full Service and Half Service event planning packages: what's included, starting prices, and how to book.",
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <ScrollReveal />
      <SiteNav />

      <header className="border-b border-line bg-secondary">
        <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-12">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-fg">Services</span>
          </nav>
          <h1 className="mt-3 font-sans text-[32px] leading-tight font-extrabold tracking-tight sm:text-[40px]">
            Choose Your <span className="text-gold">Service</span>
          </h1>
          <p className="mt-2 max-w-[620px] text-[15.5px] text-muted">
            Two ways to work with us. See everything included in each package, then pick one to start your booking.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
        <ServiceCards />
        <p className="mt-10 text-center text-[14px] text-muted">
          Not sure which one fits? Read our <Link href="/faq" className="font-semibold text-gold-strong hover:underline">FAQ</Link> or{" "}
          <a href="#contact" className="font-semibold text-gold-strong hover:underline">contact us</a>.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
