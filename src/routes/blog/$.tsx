import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { InlineTOC } from "fumadocs-ui/components/inline-toc";
import { DocsBody } from "fumadocs-ui/layouts/docs/page";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Suspense, use } from "react";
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

  return (
    <main className="flex-1 flex flex-col items-center overflow-x-hidden bg-background w-full pb-28">
      <div className="w-full max-w-4xl mx-auto px-6 pt-16 pb-8 relative z-10">
        <div className="mb-8 border-b border-border/50 pb-6">
          <Link
            to="/blog"
            className="text-sm font-medium text-muted-foreground hover:text-emerald-500 transition-colors inline-flex items-center gap-2 mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Blog
          </Link>

          <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-muted-foreground mb-5">
            {(page as any).data?.tags && (
              <Badge variant="emerald" className="font-mono uppercase tracking-wider">
                {(page as any).data.tags[0] || "Release"}
              </Badge>
            )}
            {(page as any).data?.date && (
              <span>
                {new Date((page as any).data.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-5 leading-tight text-foreground text-balance">
            {page.title}
          </h1>

          <p className="text-lg text-muted-foreground mb-6 leading-relaxed text-balance">
            {page.description}
          </p>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>Pace Team</span>
          </div>
        </div>

        {toc.length > 0 && <InlineTOC items={toc} className="mb-4" />}
      </div>

      <div className="w-full max-w-4xl mx-auto px-6 relative z-10">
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
                className="group rounded-xl border border-border/70 bg-card/50 p-4 hover:border-emerald-500/50 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                  Newer Post
                </div>
                <div className="mt-1.5 font-semibold text-sm text-foreground group-hover:text-emerald-500 transition-colors line-clamp-2">
                  {newerPost.title}
                </div>
              </Link>
            ) : (
              <div />
            )}

            {olderPost ? (
              <Link
                to={olderPost.url}
                className="group rounded-xl border border-border/70 bg-card/50 p-4 text-right hover:border-emerald-500/50 transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  Older Post
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="mt-1.5 font-semibold text-sm text-foreground group-hover:text-emerald-500 transition-colors line-clamp-2">
                  {olderPost.title}
                </div>
              </Link>
            ) : null}
          </nav>
        )}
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
