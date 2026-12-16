import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/notebook/page";
import { useMemo, Suspense, use } from "react";
import { BookOpen, Compass, Download, FlaskConical, Library, Package } from "lucide-react";
import { useMDXComponents } from "@/components/mdx";
import { baseOptions } from "@/lib/layout.shared";
import { encodeMarkdownUrl, gitConfig } from "@/lib/shared";
import { docs, source } from "@/lib/source";

export const Route = createFileRoute("/docs/$")({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split("/") ?? [];
    const data = await loader({ data: slugs });
    await docs.getPage(data.path)?.preload();
    return data;
  },
});

const loader = createServerFn({
  method: "GET",
})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slugs }) => {
    const page = source.getPage(slugs);
    if (!page) throw notFound();

    return {
      path: page.path,
      markdownUrl: encodeMarkdownUrl(page.slugs, page.locale),
      pageTree: await source.serializePageTree(source.getPageTree()),
    };
  });

function Content({ path, markdownUrl }: { path: string; markdownUrl: string }) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);

  const { toc } = use(page.load());
  const MDX = page.body;

  return (
    <DocsPage
      toc={toc}
      breadcrumb={{ enabled: true }}
      tableOfContent={{ style: "clerk" }}
    >
      <DocsTitle>{page.title}</DocsTitle>
      <DocsDescription>{page.description}</DocsDescription>
      <div className="flex flex-row flex-wrap gap-2 items-center border-b border-border/80 -mt-4 pb-5 mb-2">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${path}`}
        />
      </div>
      <DocsBody>
        <MDX components={useMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

function collectPageUrls(nodes: any[], out: Set<string>) {
  for (const node of nodes ?? []) {
    if (node.type === "page" && typeof node.url === "string") {
      out.add(node.url.replace(/\/$/, "") || "/");
    } else if (node.type === "folder") {
      if (node.index && typeof node.index.url === "string") {
        out.add(node.index.url.replace(/\/$/, "") || "/");
      }
      collectPageUrls(node.children, out);
    }
  }
}

function Page() {
  const { pageTree, path, markdownUrl } = useFumadocsLoader(
    Route.useLoaderData(),
  );
  const base = baseOptions();
  const tabs = useMemo(() => {
    const langUrls = new Set<string>(["/docs"]);
    collectPageUrls(pageTree?.children ?? [], langUrls);
    return [
      {
        title: "Language",
        url: "/docs",
        urls: langUrls,
        icon: <BookOpen className="w-4 h-4" />,
      },
      {
        title: "Standard Library",
        url: "/docs/stdlib",
        icon: <Library className="w-4 h-4" />,
      },
      {
        title: "Packages",
        url: "/docs/packages",
        icon: <Package className="w-4 h-4" />,
      },
      {
        title: "Testing",
        url: "/docs/testing",
        icon: <FlaskConical className="w-4 h-4" />,
      },
      {
        title: "Guides & Benchmarks",
        url: "/docs/guides/cookbook",
        urls: new Set([
          "/docs/guides/cookbook",
          "/docs/guides/benchmarks",
          "/docs/guides/comparisons",
        ]),
        icon: <Compass className="w-4 h-4" />,
      },
      {
        title: "Releases",
        url: "/docs/releases/downloads",
        urls: new Set([
          "/docs/releases/downloads",
          "/docs/releases/changelog",
        ]),
        icon: <Download className="w-4 h-4" />,
      },
    ];
  }, [pageTree]);

  return (
    <DocsLayout
      {...base}
      nav={{ ...base.nav, mode: "top" }}
      tree={pageTree}
      tabMode="navbar"
      tabs={tabs}
    >
      <Link to={markdownUrl} hidden />
      <Suspense>
        <Content path={path} markdownUrl={markdownUrl} />
      </Suspense>
    </DocsLayout>
  );
}
