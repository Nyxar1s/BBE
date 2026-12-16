import Link from "next/link";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";

/** Shared shell for the FAQ, Data Privacy Notice and Terms and Conditions pages. */
export function LegalPage({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteNav />

      <header className="border-b border-line bg-secondary">
        <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6 sm:py-12">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-fg">{title}</span>
          </nav>
          <h1 className="mt-3 font-sans text-[32px] leading-tight font-extrabold tracking-tight sm:text-[40px]">{title}</h1>
          <p className="mt-2 max-w-[620px] text-[15.5px] text-muted">{intro}</p>
          {updated && <p className="mt-3 text-[13px] text-muted">Last updated: {updated}</p>}
        </div>
      </header>

      <main className="mx-auto max-w-[820px] px-4 py-10 text-[15px] leading-relaxed text-fg/85 sm:px-6 sm:py-12">
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}

/** A numbered section heading plus its body. */
export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-9">
      <h2 className="mb-3 font-sans text-[20px] font-bold tracking-tight text-fg">{title}</h2>
      <div className="space-y-3 [&_a]:font-semibold [&_a]:text-gold-strong [&_a:hover]:underline [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}
