import { PaceCode } from "@/components/docs/PaceCode";
import { Badge } from "@/components/ui/badge";
import { baseOptions } from "@/lib/layout.shared";
import { discordUrl } from "@/lib/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import {
  ArrowRight,
  Check,
  Copy,
  FileCode2,
  Play,
  Sparkles,
  Terminal,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";

const AtGlancePlayground = lazy(() =>
  import("@/components/docs/AtGlancePlayground").then((m) => ({
    default: m.AtGlancePlayground,
  })),
);
const BenchmarkShowcase = lazy(() =>
  import("@/components/docs/BenchmarkShowcase").then((m) => ({
    default: m.BenchmarkShowcase,
  })),
);
const CliExplorer = lazy(() =>
  import("@/components/docs/CliExplorer").then((m) => ({
    default: m.CliExplorer,
  })),
);
const LanguageComparison = lazy(() =>
  import("@/components/docs/LanguageComparison").then((m) => ({
    default: m.LanguageComparison,
  })),
);

export const Route = createFileRoute("/")({
  component: Home,
});

const METRICS = [
  { metric: "1.73 ms", label: "Actor Fanout (100K)", sub: "140.1 KB binary" },
  { metric: "5.99 ms", label: "SQLite C FFI (10K)", sub: "146.8 KB binary" },
  { metric: "4.07 ms", label: "CLI Log Grep (2.3 MB)", sub: "150.8 KB binary" },
  { metric: "~1.4 ms", label: "Cold Startup", sub: "Zero GC • C11 (-O3)" },
];

type HeroSnippetId = "hello" | "http" | "actor";

const HERO_SNIPPETS: Record<
  HeroSnippetId,
  { file: string; label: string; code: string; output: string; meta: string }
> = {
  hello: {
    file: "hello.pace",
    label: "Null-safe",
    meta: "142 KB binary",
    code: `fn greet(name: string, role: string? = null) -> string {
  return "Hello, \${name} (\${role ?? "builder"})!"
}

fn main() {
  for member in ["Alice", "Bob", "Cara"] {
    println(greet(member))
  }
}`,
    output: `Hello, Alice (builder)!
Hello, Bob (builder)!
Hello, Cara (builder)!`,
  },
  http: {
    file: "fetch.pace",
    label: "HTTP JSON",
    meta: "305 KB binary",
    code: `import std.http { fetch }

fn main() -> Result<Unit, string> {
  let res = fetch(
    "https://api.pacelang.dev/ping",
    method: "POST",
    body: {"ok": true}
  )?
  println("Status: \${res.status}")
  return ok()
}`,
    output: `Status: 200`,
  },
  actor: {
    file: "counter.pace",
    label: "Actors",
    meta: "Zero mutexes",
    code: `actor Counter {
  var total: int = 0
  fn add(n: int) { self.total = self.total + n }
  fn get() -> int { return self.total }
}

async fn main() -> Future<Unit> {
  let c = Counter()
  c.add(42)
  println("Total: \${await c.get()}")
}`,
    output: `Total: 42`,
  },
};

function Home() {
  const [os, setOs] = useState<"linux" | "windows">("linux");
  const [copied, setCopied] = useState(false);
  const [heroTab, setHeroTab] = useState<HeroSnippetId>("hello");

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const installCommand =
    os === "linux"
      ? "curl -fsSL https://pacelang.dev/install.sh | bash"
      : "irm https://pacelang.dev/install.ps1 | iex";

  const activeHero = HERO_SNIPPETS[heroTab];

  return (
    <HomeLayout {...baseOptions()}>
      <main className="flex-1 flex flex-col overflow-x-hidden bg-background">
        {/* Ambient grid + floating spotlights */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_65%_50%_at_50%_0%,#fff_65%,transparent_100%)] dark:mask-[radial-gradient(ellipse_65%_50%_at_50%_0%,#000_65%,transparent_100%)]" />
          <div
            className="absolute -top-24 left-[12%] h-[420px] w-[420px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(249,115,22,0.14) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute top-16 right-[8%] h-[360px] w-[360px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(244,63,94,0.10) 0%, transparent 70%)",
            }}
          />
        </div>

        {/* Hero Section */}
        <section className="relative w-full border-b border-border z-10">
          <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-352 items-center px-6 py-14 sm:px-8">
            <div className="grid w-full items-center gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(540px,1fr)] xl:gap-12">
              {/* Left: Pitch & Install */}
              <div className="min-w-0">
                <Link
                  className="animate-pace-fade-up group inline-flex max-w-full items-center gap-2.5 rounded-full border border-border/80 bg-card/80 py-1 pl-1 pr-3.5 text-xs sm:text-sm leading-none text-muted-foreground backdrop-blur-sm hover:border-orange-500/40 hover:bg-card transition-all"
                  to="/blog/$"
                  params={{ _splat: "v0-5-0-release" }}
                >
                  <Badge
                    variant="brand"
                    className="shrink-0 gap-1.5 py-1 font-mono text-[0.72rem] tracking-tight"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                    v0.5.0
                  </Badge>
                  <span className="min-w-0 truncate font-medium text-foreground/90 group-hover:text-foreground transition-colors">
                    Release notes
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground group-hover:text-orange-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                <h1 className="animate-pace-fade-up-delay-1 text-balance font-bold leading-[1.08] tracking-tight text-foreground mt-6 text-4xl md:text-5xl xl:text-[clamp(2.4rem,3.1vw,3.2rem)]">
                  A fast,{" "}
                  <span className="italic bg-linear-to-r from-amber-400 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                    natively compiled
                  </span>{" "}
                  language built to ship.
                </h1>

                <p className="animate-pace-fade-up-delay-2 text-balance text-lg leading-[1.7] text-muted-foreground md:text-xl mt-5">
                  Write clean code with{" "}
                  <span className="text-foreground font-medium">
                    zero GC pauses
                  </span>
                  ,{" "}
                  <span className="text-foreground font-medium">
                    compile-time null safety
                  </span>
                  , and{" "}
                  <span className="text-foreground font-medium">
                    direct C FFI
                  </span>
                  . Built for both humans and AI coding agents.
                </p>

                {/* Install Widget */}
                <div className="animate-pace-fade-up-delay-3 mt-8">
                  <div className="group/install w-full max-w-xl text-left rounded-xl border border-border bg-card/80 backdrop-blur shadow-lg overflow-hidden transition-all duration-200 hover:border-orange-500/45 hover:shadow-[0_0_28px_-10px_rgba(249,115,22,0.35)]">
                    {/* Crisp Tab Header */}
                    <div className="flex items-center justify-between border-b border-border/80 bg-muted/40 px-2 pt-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setOs("linux");
                            setCopied(false);
                          }}
                          className={`relative cursor-pointer rounded-t-lg px-3.5 py-2 font-mono text-xs transition-all duration-200 ${
                            os === "linux"
                              ? "text-orange-500 dark:text-orange-400 font-semibold bg-background/70"
                              : "text-muted-foreground hover:text-foreground hover:bg-background/35"
                          }`}
                        >
                          Linux / macOS
                          <span
                            className={`absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-orange-500 transition-all duration-200 ${
                              os === "linux"
                                ? "opacity-100 scale-x-100"
                                : "opacity-0 scale-x-50"
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOs("windows");
                            setCopied(false);
                          }}
                          className={`relative cursor-pointer rounded-t-lg px-3.5 py-2 font-mono text-xs transition-all duration-200 ${
                            os === "windows"
                              ? "text-orange-500 dark:text-orange-400 font-semibold bg-background/70"
                              : "text-muted-foreground hover:text-foreground hover:bg-background/35"
                          }`}
                        >
                          Windows
                          <span
                            className={`absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-orange-500 transition-all duration-200 ${
                              os === "windows"
                                ? "opacity-100 scale-x-100"
                                : "opacity-0 scale-x-50"
                            }`}
                          />
                        </button>
                      </div>
                      <span
                        key={os}
                        className="animate-pace-panel-in mr-2 mb-1.5 rounded border border-border/70 bg-background/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                      >
                        {os === "linux" ? "bash" : "powershell"}
                      </span>
                    </div>

                    {/* Interactive Command Row */}
                    <button
                      type="button"
                      onClick={() => handleCopy(installCommand)}
                      aria-label={`Copy ${os === "linux" ? "Linux/macOS" : "Windows"} install command`}
                      className={`group flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left font-mono text-[0.9rem] transition-all duration-200 active:scale-[0.995] ${
                        copied
                          ? "bg-orange-500/8"
                          : "bg-background/40 hover:bg-orange-500/[0.04]"
                      }`}
                    >
                      <span className="select-none font-bold text-orange-500">
                        {os === "linux" ? "$" : ">"}
                      </span>
                      <span
                        key={installCommand}
                        className="animate-pace-panel-in min-w-0 flex-1 truncate text-foreground"
                      >
                        {installCommand}
                      </span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 ${
                          copied
                            ? "border-orange-500/50 bg-orange-500/15 text-orange-500 dark:text-orange-400 scale-105"
                            : "border-border bg-card/80 text-muted-foreground group-hover:border-orange-500/40 group-hover:text-orange-500 dark:group-hover:text-orange-400 group-hover:bg-orange-500/10"
                        }`}
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Copy</span>
                          </>
                        )}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="animate-pace-fade-up-delay-3 mt-6 flex flex-wrap items-center gap-4">
                  <Link
                    to="/docs/$"
                    params={{ _splat: "getting-started/quickstart" }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 transition-colors shadow-sm"
                  >
                    Quickstart (5 min)
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/docs/$"
                    params={{ _splat: "" }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:border-orange-500/50 hover:text-orange-500 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                    Interactive Docs
                  </Link>
                  <a
                    href="/llms.txt"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-orange-500 transition-colors"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    llms.txt
                  </a>
                </div>
              </div>

              {/* Right: Interactive Hero Code Card */}
              <div className="animate-pace-fade-up-delay-2 overflow-hidden rounded-2xl border border-border bg-[#0f0d0c] text-[#f4efe9] w-full min-w-0 shadow-2xl transition-all hover:border-orange-500/40">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 bg-white/5 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                    <div className="flex items-center gap-1 ml-2">
                      {(["hello", "http", "actor"] as HeroSnippetId[]).map(
                        (id) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setHeroTab(id)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-mono transition-all ${
                              heroTab === id
                                ? "bg-orange-500/15 text-orange-400 border border-orange-500/30"
                                : "text-zinc-400 hover:text-zinc-200 border border-transparent"
                            }`}
                          >
                            {HERO_SNIPPETS[id].label}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                  <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">
                    {activeHero.file}
                  </span>
                </div>

                <div key={heroTab} className="animate-pace-panel-in">
                  <PaceCode code={activeHero.code} />

                  <div className="border-t border-white/10 bg-[#090807] px-5 py-3.5 font-mono text-xs">
                    <div className="flex items-center justify-between text-zinc-500 mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-orange-400">
                        <Play className="w-3 h-3" />
                        $ pace run
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        {activeHero.meta}
                      </span>
                    </div>
                    <pre className="text-amber-200/95 leading-relaxed whitespace-pre">
                      {activeHero.output}
                      <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-orange-400 animate-pace-cursor" />
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Compact Metrics Bar */}
        <section className="relative z-10 border-b border-border bg-card/30">
          <div className="mx-auto w-full max-w-352 px-6 py-8 sm:px-8">
            <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
              {METRICS.map((item) => (
                <div key={item.label} className="text-center">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-orange-500">
                    {item.metric}
                  </div>
                  <div className="mt-1 font-medium text-foreground text-sm">
                    {item.label}
                  </div>
                  <div className="text-xs text-muted-foreground">{item.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 1. Interactive Playground: How Pace Runs & Breaks */}
        <section className="relative z-10 border-b border-border">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold tracking-widest uppercase text-orange-500">
                Interactive Playground
              </p>
              <h2 className="mt-2 text-balance font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                See How Pace Runs — and How It Breaks
              </h2>
              <p className="mt-4 text-balance text-muted-foreground text-lg">
                Toggle between valid and broken snippets to inspect real compiler
                errors, compact <code className="font-mono text-sm bg-muted px-1.5 py-0.5 rounded">--json</code> output,
                and step-by-step execution flow.
              </p>
            </div>

            <div className="mt-12">
              <Suspense fallback={null}>
                <AtGlancePlayground initialLesson="null-safety" compact />
              </Suspense>
            </div>
          </div>
        </section>

        {/* 2. Side-by-Side Example Comparison */}
        <section className="relative z-10 border-b border-border bg-muted/15">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center mb-12">
              <p className="text-sm font-semibold tracking-widest uppercase text-orange-500">
                Side by Side
              </p>
              <h2 className="mt-2 font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Same Logic. Less Ceremony.
              </h2>
              <p className="mt-3 text-muted-foreground text-lg">
                Compare real Pace code directly against Go, Rust, and TypeScript.
              </p>
            </div>

            <Suspense fallback={null}>
              <LanguageComparison />
            </Suspense>
          </div>
        </section>

        {/* 3. Interactive CLI & AI-Agent Terminal */}
        <section className="relative z-10 border-b border-border">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center mb-12">
              <p className="text-sm font-semibold tracking-widest uppercase text-amber-500">
                One Binary Toolchain
              </p>
              <h2 className="mt-2 font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Built for Humans &amp; AI Coding Agents
              </h2>
              <p className="mt-3 text-muted-foreground text-lg">
                Click any command to see its output — including compact{" "}
                <code className="font-mono text-sm bg-muted px-1.5 py-0.5 rounded">--json</code>{" "}
                flags built for fast edit-check-test loops.
              </p>
            </div>

            <Suspense fallback={null}>
              <CliExplorer />
            </Suspense>
          </div>
        </section>

        {/* 4. Live Benchmarks */}
        <section className="relative z-10 border-b border-border bg-muted/15">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center mb-10">
              <p className="text-sm font-semibold tracking-widest uppercase text-orange-500">
                Real Hardware Numbers
              </p>
              <h2 className="mt-2 font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Native Speed Without Compromise
              </h2>
              <p className="mt-3 text-muted-foreground">
                Measured directly via{" "}
                <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                  benchmarks/pace_bench
                </code>
                .
              </p>
            </div>

            <Suspense fallback={null}>
              <BenchmarkShowcase />
            </Suspense>

            <div className="mt-8 flex justify-center gap-6">
              <Link
                to="/docs/$"
                params={{ _splat: "guides/benchmarks" }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:underline"
              >
                Full Benchmark Report
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/docs/$"
                params={{ _splat: "guides/cookbook" }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-orange-500 transition-colors"
              >
                Browse Cookbook
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Global Footer */}
        <footer className="w-full border-t border-border bg-card/30 z-10">
          <div className="mx-auto w-full max-w-352 px-6 py-16 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo.png"
                    alt="Pace Logo"
                    className="w-7 h-7 object-contain"
                  />
                  <span className="text-lg font-bold tracking-tight text-foreground">
                    Pace<span className="text-orange-500">.</span>
                  </span>
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                  A fast, natively compiled language built to ship—with zero GC
                  pauses, strict null safety, and direct C FFI.
                </p>
                <div className="flex items-center gap-4 pt-1 text-muted-foreground">
                  <a
                    href="https://github.com/pace-lang/pace"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors text-xs font-mono"
                  >
                    GitHub
                  </a>
                  <a
                    href={discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors text-xs font-mono"
                  >
                    Discord
                  </a>
                  <a
                    href="https://pkg.pacelang.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-orange-500 transition-colors text-xs font-mono"
                  >
                    Registry
                  </a>
                  <a
                    href="/rss.xml"
                    className="hover:text-foreground transition-colors text-xs font-mono"
                  >
                    RSS
                  </a>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Docs
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Documentation
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "getting-started/quickstart" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Quickstart
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "guides/cookbook" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Cookbook
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/blog"
                      className="hover:text-foreground transition-colors"
                    >
                      Blog
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Toolkit
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "getting-started/cli-reference" }}
                      className="hover:text-foreground transition-colors"
                    >
                      CLI Reference
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "packages" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Package Manager
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "testing" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Test Runner
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "stdlib/io" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Standard Library
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "guides/benchmarks" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Benchmarks
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Ecosystem
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <a
                      href="https://pkg.pacelang.dev/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-orange-500 transition-colors"
                    >
                      Package Registry
                    </a>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "guides/comparisons" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Comparisons
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "getting-started/tooling" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Editor &amp; LSP
                    </Link>
                  </li>
                  <li>
                    <a
                      href="https://github.com/pace-lang/pace"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground transition-colors"
                    >
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a
                      href={discordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground transition-colors"
                    >
                      Discord
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  AI &amp; Project
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <a
                      href="/llms.txt"
                      className="hover:text-foreground transition-colors inline-flex items-center gap-1.5"
                    >
                      <Terminal className="w-3.5 h-3.5 text-orange-500" />
                      llms.txt
                    </a>
                  </li>
                  <li>
                    <a
                      href="/llms-full.txt"
                      className="hover:text-foreground transition-colors"
                    >
                      llms-full.txt
                    </a>
                  </li>
                  <li>
                    <Link
                      to="/blog/$"
                      params={{ _splat: "v0-5-0-release" }}
                      className="hover:text-foreground transition-colors"
                    >
                      v0.5.0 Release
                    </Link>
                  </li>
                  <li>
                    <a
                      href="/rss.xml"
                      className="hover:text-foreground transition-colors"
                    >
                      RSS Feed
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-14 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
              <p>&copy; 2026 Pace Language Contributors. All rights reserved.</p>
              <span className="font-mono text-muted-foreground/80">v0.5.0</span>
            </div>
          </div>
        </footer>
      </main>
    </HomeLayout>
  );
}
