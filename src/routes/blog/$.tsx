import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { InlineTOC } from "fumadocs-ui/components/inline-toc";
import { DocsBody } from "fumadocs-ui/layouts/docs/page";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { ArrowLeft, ArrowRight, Check, Clock, Link2 } from "lucide-react";
import { Suspense, use, useEffect, useState } from "react";
import { useMDXComponents } from "@/components/mdx";
import { Badge } from "@/components/ui/badge";
import { baseOptions } from "@/lib/layout.shared";
import { blogDocs, blogSource } from "@/lib/source";

export const Route = createFileRoute("/blog/$")({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split("/") ?? [];
    const data = await loader({ data: slugs });
    await blogDocs.getPage(data.path)?.preload();
    return data;
  },
});

const loader = createServerFn({
  method: "GET",
})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slugs }) => {
    const page = blogSource.getPage(slugs);
    if (!page) throw notFound();

    const sortedPosts = [...blogSource.getPages()].sort((a, b) => {
      const dateA = new Date((a.data as any).date ?? 0).getTime();
      const dateB = new Date((b.data as any).date ?? 0).getTime();
      return dateB - dateA;
    });

    const currentIndex = sortedPosts.findIndex((p) => p.url === page.url);
    const newerPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;
    const olderPost =
      currentIndex >= 0 && currentIndex < sortedPosts.length - 1
        ? sortedPosts[currentIndex + 1]
        : null;

    return {
      path: page.path,
      pageTree: await blogSource.serializePageTree(blogSource.getPageTree()),
      newerPost: newerPost
        ? { url: newerPost.url, title: newerPost.data.title }
        : null,
      olderPost: olderPost
        ? { url: olderPost.url, title: olderPost.data.title }
        : null,
    };
  });

function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-linear-to-r from-amber-400 via-orange-500 to-rose-500 transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function Content({
  path,
  newerPost,
  olderPost,
}: {
  path: string;
  newerPost: { url: string; title: string } | null;
  olderPost: { url: string; title: string } | null;
}) {
  const page = blogDocs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);

  const { toc } = use(page.load());
  const MDX = page.body;
  const [copiedLink, setCopiedLink] = useState(false);

  const tags: string[] = Array.isArray((page as any).data?.tags)
    ? (page as any).data.tags.slice(0, 4)
    : [];
  const estMinutes = Math.max(2, Math.round(toc.length * 0.75 + 1));

  const copyPostLink = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <main className="relative flex-1 flex flex-col items-center overflow-x-hidden bg-background w-full pb-28">
      <ReadingProgressBar />

      {/* Subtle ambient grid + warm header glow */}
      <div className="absolute inset-x-0 top-0 h-96 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_70%_75%_at_50%_0%,#fff_55%,transparent_100%)] dark:mask-[radial-gradient(ellipse_70%_75%_at_50%_0%,#000_55%,transparent_100%)]" />
        <div className="animate-pace-orb absolute -top-28 left-[14%] h-72 w-72 rounded-full bg-orange-500/12 blur-[100px]" />
        <div className="animate-pace-orb-alt absolute -top-20 right-[12%] h-64 w-64 rounded-full bg-rose-500/8 blur-[100px]" />
      </div>

      <div className="w-full max-w-6xl mx-auto px-6 pt-14 relative z-10">
        {/* Post Header */}
        <header className="max-w-3xl mb-10 border-b border-border/60 pb-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <Link
              to="/blog"
              className="text-sm font-medium text-muted-foreground hover:text-orange-500 transition-colors inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Blog
            </Link>
            <button
              type="button"
              onClick={copyPostLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card/60 px-2.5 py-1 text-xs font-mono text-muted-foreground hover:border-orange-500/40 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                  Copied link
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  Share
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-muted-foreground mb-5">
            {tags.map((tag, idx) => (
              <Badge
                key={tag}
                variant={idx === 0 ? "brand" : "outline"}
                className="font-mono uppercase tracking-wider text-[11px]"
              >
                {tag}
              </Badge>
            ))}
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-5 leading-[1.12] text-foreground text-balance">
            {page.title}
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-6 leading-relaxed text-balance">
            {page.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-mono">
            <span className="text-foreground/90 font-sans font-medium">
              Pace Team
            </span>
            {(page as any).data?.date && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>
                  {new Date((page as any).data.date).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    },
                  )}
                </span>
              </>
            )}
            <span aria-hidden="true">&middot;</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />~{estMinutes} min read
            </span>
          </div>
        </header>

        {/* Main Article + Sticky Desktop TOC */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,48rem)_240px] gap-12 items-start">
          <article className="min-w-0">
            {toc.length > 0 && (
              <div className="xl:hidden mb-8">
                <InlineTOC items={toc} />
              </div>
            )}

            <DocsBody>
              <MDX components={useMDXComponents()} />
            </DocsBody>

            {(newerPost || olderPost) && (
              <nav
                aria-label="Blog post navigation"
                className="mt-16 pt-8 border-t border-border/60 grid gap-4 sm:grid-cols-2"
              >
                {newerPost ? (
                  <Link
                    to={newerPost.url}
                    className="group rounded-xl border border-border/70 bg-card/50 p-4 hover:border-orange-500/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                      Newer Post
                    </div>
                    <div className="mt-1.5 font-semibold text-sm text-foreground group-hover:text-orange-500 transition-colors line-clamp-2">
                      {newerPost.title}
                    </div>
                  </Link>
                ) : (
                  <div />
                )}

                {olderPost ? (
                  <Link
                    to={olderPost.url}
                    className="group rounded-xl border border-border/70 bg-card/50 p-4 text-right hover:border-orange-500/50 transition-colors"
                  >
                    <div className="flex items-center justify-end gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      Older Post
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="mt-1.5 font-semibold text-sm text-foreground group-hover:text-orange-500 transition-colors line-clamp-2">
                      {olderPost.title}
                    </div>
                  </Link>
                ) : null}
              </nav>
            )}
          </article>

          {/* Sticky Right-Side TOC on Desktop */}
          {toc.length > 0 && (
            <aside
              aria-label="On this page"
              className="hidden xl:block sticky top-24 border-l border-border/70 pl-5"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                On this page
              </p>
              <ul className="space-y-2 text-xs leading-snug">
                {toc.map((item) => (
                  <li
                    key={item.url}
                    style={{
                      paddingLeft: item.depth > 2 ? `${(item.depth - 2) * 12}px` : undefined,
                    }}
                  >
                    <a
                      href={item.url}
                      className="block text-muted-foreground hover:text-orange-500 transition-colors"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </div>
    </main>
  );
}

function Page() {
  const { path, newerPost, olderPost } = useFumadocsLoader(
    Route.useLoaderData(),
  );

  return (
    <HomeLayout {...baseOptions()}>
      <Suspense>
        <Content path={path} newerPost={newerPost} olderPost={olderPost} />
      </Suspense>
    </HomeLayout>
  );
}
