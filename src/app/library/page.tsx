import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Crown, Lock, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion";
import { DrillsLibraryPreview } from "@/components/drills-library-preview";
import {
  getLibraryAccess,
  loadDrillCategories,
  loadFavouriteDrillIds,
  loadLibraryResources,
} from "@/lib/drills-store.server";
import { newDrillIds } from "@/lib/drills-library-content";
import {
  filterCategoriesForAccess,
  getMembership,
  MEMBERSHIPS,
} from "@/lib/memberships";

export const metadata = {
  title: "Netball Drill Library",
  description:
    "Hundreds of netball drills with coaching cues, progressions and video — filmed and taught by former Australian Diamond Caitlyn Strachan. Browse by position, skill and focus area.",
  alternates: { canonical: "https://ccnetball.com/library" },
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ drill?: string; view?: string }>;
}) {
  const {
    supabase,
    user,
    isAdmin,
    hasSubscription,
    hasAccess,
    deviceRevoked,
    memberships,
    grants,
  } = await getLibraryAccess();
  if (!user) redirect("/login?next=/library");
  if (deviceRevoked) redirect("/signed-out");
  const { drill, view } = await searchParams;
  // Admins can preview the library as each membership sees it.
  const previewAs = isAdmin ? getMembership(view) : undefined;

  if (!hasAccess) {
    return (
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 -right-40 size-[35rem] rounded-full bg-[var(--brand-coral)]/25 blur-[120px]" />
        </div>
        <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center lg:px-10">
          <Reveal>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Lock className="size-8" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              A subscription is needed to open the library.
            </h1>
            <p className="mt-4 text-base text-muted-foreground">
              The Netball Drills Library is a members-only area. Choose a
              NetSetGo, Junior &amp; Senior, Centre Pass or All access
              membership to unlock it.
            </p>
            <Link
              href="/shop/drills-library"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition hover:scale-[1.02]"
            >
              Subscribe to unlock
            </Link>
          </Reveal>
        </div>
      </section>
    );
  }

  const [allCategories, resources, favourites] = await Promise.all([
    loadDrillCategories(),
    loadLibraryResources(),
    loadFavouriteDrillIds(supabase, user.id),
  ]);
  const categories = previewAs
    ? filterCategoriesForAccess(allCategories, [
        { ...previewAs.grant, ageGroups: [...previewAs.grant.ageGroups] },
      ])
    : isAdmin
      ? allCategories
      : filterCategoriesForAccess(allCategories, grants);
  const membershipNames = memberships
    .map((m) => getMembership(m)?.name)
    .filter(Boolean)
    .join(" + ");

  return (
    <>
      <section className="border-b border-border/60 bg-muted/30 print:hidden">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-14">
          <Reveal>
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft className="size-4" /> Back to my account
            </Link>
          </Reveal>

          <Reveal delay={0.03}>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Netball Drills Library
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                Welcome to the{" "}
                <span className="gradient-text">library</span>.
              </h1>
              {isAdmin && !hasSubscription && (
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                  <Crown className="size-3.5" />
                  Admin view
                </div>
              )}
            </div>
            {!isAdmin && membershipNames && (
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                Your membership: {membershipNames}
              </p>
            )}
            {isAdmin && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-muted-foreground">
                  View as:
                </span>
                {[
                  { id: "", name: "Admin (everything)" },
                  ...MEMBERSHIPS,
                ].map((m) => {
                  const on = (previewAs?.id ?? "") === m.id;
                  return (
                    <Link
                      key={m.id || "admin"}
                      href={m.id ? `/library?view=${m.id}` : "/library"}
                      className={
                        on
                          ? "rounded-full bg-foreground px-3 py-1.5 font-semibold text-background"
                          : "rounded-full border border-border bg-background px-3 py-1.5 font-semibold text-foreground/80 transition hover:border-primary/40"
                      }
                    >
                      {m.name}
                    </Link>
                  );
                })}
              </div>
            )}
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
              Pick a focus area, tap a drill, and the &quot;up next&quot; list
              stays inside the same area so you can move through a whole
              session in one sitting.
            </p>
            <Link
              href="/library/planner"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition hover:scale-[1.02]"
            >
              <Sparkles className="size-4" /> Build a session plan
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="py-10 lg:py-14 print:py-0">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <DrillsLibraryPreview
            key={previewAs?.id ?? "own"}
            categories={categories}
            initialFavourites={favourites}
            newIds={newDrillIds(allCategories)}
            initialDrill={drill}
            resources={resources}
          />
        </div>
      </section>
    </>
  );
}
