import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock } from "lucide-react";
import { getPublishedPosts } from "@/lib/blog-posts";

// Revalidate hourly so scheduled posts auto-publish on their date without
// needing a manual redeploy.
export const revalidate = 3600;

export const metadata = {
  title: "Netball Blog — athlete development, trials, mindset and recovery",
  description:
    "Netball insights from former Australian Diamond Caitlyn Strachan — athlete interviews, position deep-dives, trial prep, mindset, nutrition and recovery for developing players.",
  alternates: { canonical: "https://ccnetball.com/blog" },
};

const dateFormat = new Intl.DateTimeFormat("en-AU", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export default function BlogPage() {
  const posts = getPublishedPosts().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  return (
    <>
      <section className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-4xl px-6 py-20 lg:px-10 lg:py-24">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Blog
          </p>
          <h1 className="mt-3 font-display text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
            Inside the <span className="gradient-text">elite game.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl text-muted-foreground">
            Athlete interviews, position deep-dives, mindset and recovery.
            Written by a coach who&apos;s lived it at the highest level.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
              >
                {post.heroImage && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                    <Image
                      src={post.heroImage}
                      alt={post.heroImageAlt ?? post.title}
                      fill
                      sizes="(min-width: 768px) 400px, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-7">
                  <span className="inline-flex w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                    {post.category}
                  </span>
                  <h2 className="mt-4 font-display text-xl font-bold leading-snug">
                    {post.title}
                  </h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {post.excerpt}
                  </p>
                  <div className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      {dateFormat.format(new Date(post.date))}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      {post.readMinutes} min read
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
