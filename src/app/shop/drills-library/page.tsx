import Link from "next/link";
import { ArrowLeft, Check, PlayCircle, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion";
import { SubscribeButton } from "@/components/subscribe-button";
import { getProductBySlug } from "@/lib/shop-content";
import { MEMBERSHIPS } from "@/lib/memberships";
import { DRILLS_LIBRARY_CHECKOUT_OPEN } from "@/lib/stripe-config";

export const metadata = {
  title: "Netball Drills Library — The Netball Shop",
  alternates: { canonical: "https://ccnetball.com/shop/drills-library" },
  description:
    "A members-only library of elite netball drills, filmed and coached by Caitlyn Strachan.",
};

export default function DrillsLibraryPage() {
  const product = getProductBySlug("drills-library");
  if (!product) return null;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 -right-40 size-[35rem] rounded-full bg-[var(--brand-coral)]/25 blur-[120px]" />
          <div className="absolute -bottom-40 -left-40 size-[35rem] rounded-full bg-[var(--brand-raspberry)]/20 blur-[120px]" />
        </div>

        <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10 lg:py-20">
          <Reveal>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft className="size-4" /> Back to the shop
            </Link>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="mt-8 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PlayCircle className="size-8" />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <Sparkles className="size-3.5" />
              Members only
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              {product.name}
            </h1>
          </Reveal>

          <Reveal delay={0.2}>
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground md:text-xl">
              {product.short}
            </p>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#memberships"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:scale-[1.02]"
              >
                Choose your membership
              </a>
              <Link
                href="/login?next=/account"
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-6 py-4 text-sm font-semibold text-foreground/90 transition hover:border-primary/40 hover:bg-muted"
              >
                Members log in
              </Link>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Cancel any time from your account. No lock-in.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-t border-border/60 bg-muted/40 py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <Reveal>
            <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              What&apos;s included
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {product.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="text-base text-foreground/90">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="mt-10">
            <div id="memberships" className="scroll-mt-24">
              <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Ready to train?
              </p>
              <h3 className="mt-2 text-center font-display text-2xl font-bold tracking-tight md:text-3xl">
                Choose your membership
              </h3>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {MEMBERSHIPS.map((m) => (
                  <div
                    key={m.id}
                    className={
                      m.id === "all-access"
                        ? "flex flex-col rounded-2xl border-2 border-primary bg-card p-6 shadow-md"
                        : "flex flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
                    }
                  >
                    {m.id === "all-access" && (
                      <span className="mb-3 self-start rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                        Everything
                      </span>
                    )}
                    <h4 className="font-display text-xl font-bold tracking-tight">
                      {m.name}
                    </h4>
                    {/* Prices stay hidden until the library launches. */}
                    {DRILLS_LIBRARY_CHECKOUT_OPEN && (
                      <p className="mt-1 font-display text-3xl font-extrabold tracking-tight">
                        ${m.priceAud}
                        <span className="ml-1 text-sm font-semibold text-muted-foreground">
                          AUD / year
                        </span>
                      </p>
                    )}
                    <p className="mt-2 flex-1 text-sm text-muted-foreground">
                      {m.short}
                    </p>
                    <div className="mt-6">
                      <SubscribeButton
                        membership={m.id}
                        label={`Join ${m.name}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-md transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                Every membership includes the session planner, using the
                drills in your membership.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
