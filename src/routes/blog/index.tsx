import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { ArrowRight, Rss, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { baseOptions } from "@/lib/layout.shared";
import { blogSource } from "@/lib/source";

interface BlogPostSummary {
  url: string;
  title: string;
  description: string;
  date: string | null;
  tags: string[];
}

const loadBlogPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<BlogPostSummary[]> => {
    return [...blogSource.getPages()]
      .sort((a, b) => {
        const dateA = new Date((a.data as any).date ?? 0).getTime();
        const dateB = new Date((b.data as any).date ?? 0).getTime();
        return dateB - dateA;
      })
      .map((post) => {
        const rawDate = (post.data as any).date;
        const dateStr = rawDate ? new Date(rawDate).toISOString() : null;
        return {
          url: post.url,
          title: post.data.title,
          description: post.data.description ?? "",
          date: dateStr,
          tags: ((post.data as any).tags || []) as string[],
        };
      });
  },
);

export const Route = createFileRoute("/blog/")({
  loader: () => loadBlogPosts(),
  component: BlogIndex,
});

function isReleasePost(tags: string[]) {
  return tags.some(
    (t) =>
      t.toLowerCase().includes("release") || t.toLowerCase().startsWith("v0."),
  );
}

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function BlogIndex() {
  const posts = Route.useLoaderData();
  const [filter, setFilter] = useState<"Everything" | "Releases" | "Articles">(
    "Everything",
  );
  const [query, setQuery] = useState("");

  const featuredPost = posts[0];
  const isDefaultView = filter === "Everything" && query.trim() === "";

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const isRelease = isReleasePost(post.tags);
      if (filter === "Releases" && !isRelease) return false;
      if (filter === "Articles" && isRelease) return false;
      if (q) {
        const hay =
          `${post.title} ${post.description} ${post.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, filter, query]);

  const listPosts = isDefaultView
    ? filteredPosts.filter((p) => p.url !== featuredPost?.url)
    : filteredPosts;

  return (
    <HomeLayout {...baseOptions()}>
      <main className="relative flex-1 flex flex-col items-center bg-background w-full pb-28 overflow-x-hidden">
        {/* Subtle ambient header glow */}
        <div className="absolute inset-x-0 top-0 h-80 overflow-hidden pointer-events-none z-0">
          <div className="animate-pace-orb absolute -top-24 left-[18%] h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px]" />
          <div className="animate-pace-orb-alt absolute -top-16 right-[16%] h-64 w-64 rounded-full bg-sky-500/8 blur-[100px]" />
        </div>

        <div className="w-full max-w-4xl mx-auto px-6 pt-16 relative z-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-border/60 pb-6 animate-pace-fade-up">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-500 mb-2">
                Updates &amp; Engineering
              </p>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
                Blog
              </h1>
              <p className="mt-2 text-base text-muted-foreground">
                Release deep dives, compiler internals, benchmarks, and guides.
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
              <a
                href="/llms.txt"
                className="hover:text-emerald-500 transition-colors font-mono text-xs"
              >
                llms.txt
              </a>
              <a
                href="/rss.xml"
                className="flex items-center gap-2 hover:text-emerald-500 transition-colors"
              >
                <Rss className="w-4 h-4" />
                RSS
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-12 w-full">
            {/* Featured Latest Post (only on default view) */}
            {featuredPost && isDefaultView && (
              <Link
                to={featuredPost.url}
                className="animate-pace-fade-up-delay-1 group relative flex flex-col p-8 md:p-10 border border-border/80 rounded-2xl bg-card/55 backdrop-blur-sm hover:border-emerald-500/45 hover:bg-card/80 hover:shadow-[0_0_32px_-12px_rgba(16,185,129,0.3)] transition-all duration-300 w-full"
              >
                <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  <Badge
                    variant="emerald"
                    className="font-mono uppercase tracking-wider gap-1.5"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Latest
                  </Badge>
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {isReleasePost(featuredPost.tags) ? "Release" : "Article"}
                  </Badge>
                  {featuredPost.date && (
                    <span className="ml-1">{formatDate(featuredPost.date)}</span>
                  )}
                </div>

                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground tracking-tight leading-tight group-hover:text-emerald-500 transition-colors text-balance">
                  {featuredPost.title}
                </h2>

                <p className="text-base text-muted-foreground mb-7 leading-relaxed max-w-2xl">
                  {featuredPost.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-4 mt-auto pt-4 border-t border-border/50 text-sm text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-2">
                    {featuredPost.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-border/70 bg-background/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-500">
                    Read post
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            )}

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
              <div className="flex items-center gap-1.5">
                {(["Everything", "Releases", "Articles"] as const).map(
                  (tab) => {
                    const active = filter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFilter(tab)}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-mono transition-all duration-200 ${
                          active
                            ? "border-emerald-500/45 bg-emerald-500/12 text-emerald-500 dark:text-emerald-400 font-semibold"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  },
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search posts..."
                    className="w-48 sm:w-56 rounded-lg border border-border bg-card/60 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>
                <span className="text-xs font-mono text-muted-foreground shrink-0">
                  {filteredPosts.length}{" "}
                  {filteredPosts.length === 1 ? "post" : "posts"}
                </span>
              </div>
            </div>

            {/* Archive Post Cards */}
            {listPosts.length > 0 ? (
              <div className="grid gap-4 w-full">
                {listPosts.map((post) => {
                  const isRelease = isReleasePost(post.tags);
                  return (
                    <Link
                      key={post.url}
                      to={post.url}
                      className="group flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-xl border border-border/70 bg-card/40 p-6 hover:border-emerald-500/40 hover:bg-card/75 transition-all duration-200 animate-pace-panel-in"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-muted-foreground mb-2">
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] uppercase tracking-wider"
                          >
                            {isRelease ? "Release" : "Article"}
                          </Badge>
                          {post.date && <span>{formatDate(post.date)}</span>}
                        </div>

                        <h3 className="text-xl font-bold text-foreground group-hover:text-emerald-500 transition-colors leading-snug">
                          {post.title}
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2 max-w-2xl">
                          {post.description}
                        </p>

                        {post.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {post.tags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="font-mono text-[11px] text-muted-foreground/80"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background/50 text-muted-foreground group-hover:border-emerald-500/40 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 rounded-xl border border-dashed border-border text-muted-foreground">
                <p className="text-sm">No posts match your current filter.</p>
                {(filter !== "Everything" || query) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter("Everything");
                      setQuery("");
                    }}
                    className="mt-3 cursor-pointer text-xs font-mono text-emerald-500 hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </HomeLayout>
  );
}
