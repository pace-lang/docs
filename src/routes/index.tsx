import { createFileRoute, Link } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import {
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Layers,
  Package,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { BenchmarkShowcase } from "@/components/docs/BenchmarkShowcase";
import { Badge } from "@/components/ui/badge";
import { baseOptions } from "@/lib/layout.shared";

export const Route = createFileRoute("/")({
  component: Home,
});

type TourTab = "oop" | "safety" | "actors" | "modules";

const HIGHLIGHTS = [
  {
    metric: "3.95 ms",
    label: "Actor Fanout (100K)",
    sub: "8 workers, 144.1 KB binary",
  },
  {
    metric: "7.22 ms",
    label: "SQLite C FFI (10K)",
    sub: "1.89x faster than Dart AOT",
  },
  {
    metric: "16.11 ms",
    label: "JSON 1MB Pipeline",
    sub: "3,168 UTF-8 records parsed",
  },
  {
    metric: "~63–106 ms",
    label: "Release Compile",
    sub: "Native C11 (-O3) + mimalloc",
  },
];

const TOUR_TABS: {
  id: TourTab;
  label: string;
  file: string;
  summary: string;
}[] = [
  {
    id: "oop",
    label: "Classes & Traits",
    file: "src/user.pace",
    summary:
      "Reference-counted classes, strict traits with with, and compile-time optional types (T?).",
  },
  {
    id: "safety",
    label: "Null Safety & Result",
    file: "src/config.pace",
    summary:
      "Compile-time T? guards, Result<T, E> with ? propagation, and exhaustive enum pattern matching.",
  },
  {
    id: "actors",
    label: "Actors & Async",
    file: "src/worker.pace",
    summary:
      "State-isolated actor mailboxes paired with stackful async/await fibers (100K tasks in 3.95 ms).",
  },
  {
    id: "modules",
    label: "Selective Imports & Stdlib",
    file: "src/main.pace",
    summary:
      "Clean show/hide import filters, export import barrels, and built-in io, Path, OS, env, and process APIs.",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Memory Model",
    pace: "ARC + Escape Analysis + structs (Zero GC pauses)",
    rust: "Ownership & lifetimes",
    go: "Tracing Garbage Collector",
    dart: "Generational GC",
  },
  {
    feature: "Null Safety",
    pace: "Strict T?, ?., ??, ! at compile time",
    rust: "Option<T>",
    go: "Nil pointers at runtime",
    dart: "Sound null safety",
  },
  {
    feature: "Error Handling",
    pace: "Result<T, E>, ok()/error(), ? propagation",
    rust: "Result<T, E> + ?",
    go: "Multiple return values",
    dart: "Unchecked exceptions",
  },
  {
    feature: "Generics",
    pace: "True monomorphization (zero boxing overhead)",
    rust: "Monomorphized",
    go: "Stencil / dict hybrid",
    dart: "Reified heap objects",
  },
  {
    feature: "Concurrency",
    pace: "Actors + async/await fibers",
    rust: "Send/Sync + async runtimes",
    go: "Goroutines + channels",
    dart: "Single-thread isolates",
  },
  {
    feature: "Compilation",
    pace: "~150 ms native C (-O3) binary",
    rust: "Slow LLVM builds",
    go: "Very fast native binary",
    dart: "~1.7 s AOT snapshot",
  },
];

const TOUR_PLAIN_CODE: Record<TourTab, string> = {
  oop: `trait Serializable {
  fn toJson() -> string
}

class User with Serializable {
  let name: string
  let role: string?

  fn init(name: string, role: string?) {
    self.name = name
    self.role = role
  }

  fn toJson() -> string {
    let tag = self.role ?? "member"
    return "\${self.name} (\${tag})"
  }
}`,
  safety: `import std.io show File

enum LinkState { Connected, Offline }

fn readConfigPort(path: string) -> Result<int, string> {
  let raw = File.readText(path)?
  return raw.trim().toInt()
}

fn statusLabel(s: LinkState) -> string {
  return match s {
    Connected => "online"
    Offline => "offline"
  }
}`,
  actors: `actor Counter {
  var total: int = 0

  fn increment() { self.total = self.total + 1 }
  fn get() -> int { return self.total }
}

async fn main() -> Future<Unit> {
  let c = Counter()
  c.increment() // Detached fire-and-forget dispatch
  let n = await c.get()
  println("Count: \${n}")
}`,
  modules: `import std.io show File, Path
import std.os show OS
import std.process as process
import domain show User, UserConfig

fn main() -> Result<Unit, string> {
  let out = process.run("uname -s")?
  let logFile = Path.join(OS.tempDir(), "pace.log")
  let _ = File.writeText(logFile, out.stdout)?
  println("Arch \${OS.arch()} (\${OS.cpus()} CPUs)")
  return ok()
}`,
};

function TourCodeBlock({ tab }: { tab: TourTab }) {
  if (tab === "oop") {
    return (
      <code>
        <span className="text-[#ff7b72] font-semibold">trait</span>{" "}
        <span className="text-[#79c0ff]">Serializable</span> {"{\n"}
        {"  "}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">toJson</span>() -&gt;{" "}
        <span className="text-[#79c0ff]">string</span>
        {"\n}\n\n"}
        <span className="text-[#ff7b72] font-semibold">class</span>{" "}
        <span className="text-[#79c0ff]">User</span>{" "}
        <span className="text-[#ff7b72] font-semibold">with</span> Serializable{" "}
        {"{\n"}
        {"  "}
        <span className="text-[#ff7b72] font-semibold">let</span> name:{" "}
        <span className="text-[#79c0ff]">string</span>
        {"\n  "}
        <span className="text-[#ff7b72] font-semibold">let</span> role:{" "}
        <span className="text-[#79c0ff]">string</span>?{"\n\n  "}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#ff7b72] font-semibold">init</span>(name:{" "}
        <span className="text-[#79c0ff]">string</span>, role:{" "}
        <span className="text-[#79c0ff]">string</span>?) {"{\n"}
        {"    "}
        <span className="text-[#79c0ff]">self</span>.name = name{"\n    "}
        <span className="text-[#79c0ff]">self</span>.role = role{"\n  }\n\n  "}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">toJson</span>() -&gt;{" "}
        <span className="text-[#79c0ff]">string</span> {"{\n"}
        {"    "}
        <span className="text-[#ff7b72] font-semibold">let</span> tag ={" "}
        <span className="text-[#79c0ff]">self</span>.role ??{" "}
        <span className="text-[#a5d6ff]">"member"</span>
        {"\n    "}
        <span className="text-[#ff7b72] font-semibold">return</span>{" "}
        <span className="text-[#a5d6ff]">{'"${self.name} (${tag})"'}</span>
        {"\n  }\n}"}
      </code>
    );
  }

  if (tab === "safety") {
    return (
      <code>
        <span className="text-[#ff7b72] font-semibold">import</span> std.io{" "}
        <span className="text-[#ff7b72] font-semibold">show</span> File{"\n\n"}
        <span className="text-[#ff7b72] font-semibold">enum</span>{" "}
        <span className="text-[#79c0ff]">LinkState</span>{" "}
        {"{ Connected, Offline }\n\n"}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">readConfigPort</span>(path:{" "}
        <span className="text-[#79c0ff]">string</span>) -&gt;{" "}
        <span className="text-[#79c0ff]">Result</span>&lt;
        <span className="text-[#79c0ff]">int</span>,{" "}
        <span className="text-[#79c0ff]">string</span>&gt; {"{\n"}
        {"  "}
        <span className="text-[#ff7b72] font-semibold">let</span> raw = File.
        <span className="text-[#d2a8ff]">readText</span>(path)?{"\n  "}
        <span className="text-[#ff7b72] font-semibold">return</span> raw.
        <span className="text-[#d2a8ff]">trim</span>().
        <span className="text-[#d2a8ff]">toInt</span>(){"\n}\n\n"}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">statusLabel</span>(s: LinkState) -&gt;{" "}
        <span className="text-[#79c0ff]">string</span> {"{\n"}
        {"  "}
        <span className="text-[#ff7b72] font-semibold">return</span>{" "}
        <span className="text-[#ff7b72] font-semibold">match</span> s {"{\n"}
        {"    "}Connected =&gt;{" "}
        <span className="text-[#a5d6ff]">"online"</span>{"\n    "}
        Offline =&gt;{" "}
        <span className="text-[#a5d6ff]">"offline"</span>
        {"\n  }\n}"}
      </code>
    );
  }

  if (tab === "actors") {
    return (
      <code>
        <span className="text-[#ff7b72] font-semibold">actor</span>{" "}
        <span className="text-[#79c0ff]">Counter</span> {"{\n"}
        {"  "}
        <span className="text-[#ff7b72] font-semibold">var</span> total:{" "}
        <span className="text-[#79c0ff]">int</span> ={" "}
        <span className="text-[#79c0ff]">0</span>
        {"\n\n  "}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">increment</span>() {"{"}{" "}
        <span className="text-[#79c0ff]">self</span>.total ={" "}
        <span className="text-[#79c0ff]">self</span>.total +{" "}
        <span className="text-[#79c0ff]">1</span> {"}"}
        {"\n  "}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">get</span>() -&gt;{" "}
        <span className="text-[#79c0ff]">int</span> {"{"}{" "}
        <span className="text-[#ff7b72] font-semibold">return</span>{" "}
        <span className="text-[#79c0ff]">self</span>.total {"}"}
        {"\n}\n\n"}
        <span className="text-[#ff7b72] font-semibold">async</span>{" "}
        <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
        <span className="text-[#d2a8ff]">main</span>() -&gt;{" "}
        <span className="text-[#79c0ff]">Future</span>&lt;
        <span className="text-[#79c0ff]">Unit</span>&gt; {"{\n"}
        {"  "}
        <span className="text-[#ff7b72] font-semibold">let</span> c = Counter()
        {"\n  "}c.<span className="text-[#d2a8ff]">increment</span>(){" "}
        <span className="text-[#8b949e] italic">
          {"// Detached fire-and-forget dispatch"}
        </span>
        {"\n  "}
        <span className="text-[#ff7b72] font-semibold">let</span> n ={" "}
        <span className="text-[#ff7b72] font-semibold">await</span> c.
        <span className="text-[#d2a8ff]">get</span>(){"\n  "}
        <span className="text-[#d2a8ff]">println</span>(
        <span className="text-[#a5d6ff]">{'"Count: ${n}"'}</span>){"\n}"}
      </code>
    );
  }

  return (
    <code>
      <span className="text-[#ff7b72] font-semibold">import</span> std.io{" "}
      <span className="text-[#ff7b72] font-semibold">show</span> File, Path
      {"\n"}
      <span className="text-[#ff7b72] font-semibold">import</span> std.os{" "}
      <span className="text-[#ff7b72] font-semibold">show</span> OS{"\n"}
      <span className="text-[#ff7b72] font-semibold">import</span> std.process{" "}
      <span className="text-[#ff7b72] font-semibold">as</span> process{"\n"}
      <span className="text-[#ff7b72] font-semibold">import</span> domain{" "}
      <span className="text-[#ff7b72] font-semibold">show</span> User,
      UserConfig{"\n\n"}
      <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
      <span className="text-[#d2a8ff]">main</span>() -&gt;{" "}
      <span className="text-[#79c0ff]">Result</span>&lt;
      <span className="text-[#79c0ff]">Unit</span>,{" "}
      <span className="text-[#79c0ff]">string</span>&gt; {"{\n"}
      {"  "}
      <span className="text-[#ff7b72] font-semibold">let</span> out = process.
      <span className="text-[#d2a8ff]">run</span>(
      <span className="text-[#a5d6ff]">"uname -s"</span>)?{"\n  "}
      <span className="text-[#ff7b72] font-semibold">let</span> logFile = Path.
      <span className="text-[#d2a8ff]">join</span>(OS.
      <span className="text-[#d2a8ff]">tempDir</span>(),{" "}
      <span className="text-[#a5d6ff]">"pace.log"</span>){"\n  "}
      <span className="text-[#ff7b72] font-semibold">let</span> _ = File.
      <span className="text-[#d2a8ff]">writeText</span>(logFile, out.stdout)?
      {"\n  "}
      <span className="text-[#d2a8ff]">println</span>(
      <span className="text-[#a5d6ff]">
        {'"Arch ${OS.arch()} (${OS.cpus()} CPUs)"'}
      </span>
      ){"\n  "}
      <span className="text-[#ff7b72] font-semibold">return</span>{" "}
      <span className="text-[#d2a8ff]">ok</span>(){"\n}"}
    </code>
  );
}

function Home() {
  const [os, setOs] = useState<"linux" | "windows">("linux");
  const [copied, setCopied] = useState(false);
  const [copiedTour, setCopiedTour] = useState(false);
  const [tourTab, setTourTab] = useState<TourTab>("oop");

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyTour = () => {
    navigator.clipboard.writeText(TOUR_PLAIN_CODE[tourTab]);
    setCopiedTour(true);
    setTimeout(() => setCopiedTour(false), 2000);
  };

  const installCommand =
    os === "linux"
      ? "curl -fsSL https://raw.githubusercontent.com/pace-lang/pace/main/installer/install.sh | bash"
      : "irm https://raw.githubusercontent.com/pace-lang/pace/main/installer/install.ps1 | iex";

  const activeTour = TOUR_TABS.find((t) => t.id === tourTab) ?? TOUR_TABS[0];

  return (
    <HomeLayout {...baseOptions()}>
      <main className="flex-1 flex flex-col overflow-x-hidden bg-background">
        {/* Subtle grid overlay */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#fff_70%,transparent_100%)] dark:mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </div>

        {/* Hero Section */}
        <section className="relative w-full border-b border-border z-10">
          <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-352 items-center px-6 py-14 sm:px-8">
            <div className="grid w-full items-center gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(560px,1fr)] xl:gap-12">
              {/* Left: Text & Install */}
              <div className="min-w-0">
                <Link
                  className="group inline-flex max-w-full items-center gap-2.5 rounded-full border border-border/80 bg-card/80 py-1 pl-1 pr-3.5 text-xs sm:text-sm leading-none text-muted-foreground backdrop-blur-sm hover:border-emerald-500/40 hover:bg-card transition-all"
                  to="/blog/$"
                  params={{ _splat: "v0-1-0-release" }}
                >
                  <Badge
                    variant="emerald"
                    className="shrink-0 gap-1.5 py-1 font-mono text-[0.72rem] tracking-tight"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    v0.1.0
                  </Badge>
                  <span className="min-w-0 truncate font-medium text-foreground/90 group-hover:text-foreground transition-colors">
                    Announcement
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                </Link>

                <h1 className="text-balance font-bold leading-[1.1] tracking-tight text-foreground mt-6 text-4xl md:text-5xl xl:text-[clamp(2.3rem,3vw,3rem)]">
                  The compiled systems language that feels like{" "}
                  <span className="italic text-emerald-500">scripting.</span>
                </h1>

                <p className="text-balance text-lg leading-[1.75] text-muted-foreground md:text-xl mt-6">
                  A statically typed, natively compiled language built for
                  clarity and predictable execution. Ship native binaries with{" "}
                  <span className="text-foreground font-medium">
                    zero GC pauses
                  </span>
                  ,{" "}
                  <span className="text-foreground font-medium">
                    strict null safety
                  </span>
                  , and{" "}
                  <span className="text-foreground font-medium">
                    effortless C FFI
                  </span>
                  .
                </p>

                {/* Install Widget */}
                <div className="mt-8">
                  <div className="w-full max-w-xl text-left">
                    <div className="flex items-center gap-1 rounded-t-lg border-x border-t border-border bg-card/60 p-1.5 backdrop-blur">
                      <button
                        type="button"
                        onClick={() => setOs("linux")}
                        className={`rounded-md px-3.5 py-1.5 font-mono text-xs leading-none transition-colors ${
                          os === "linux"
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Linux / macOS
                      </button>
                      <button
                        type="button"
                        onClick={() => setOs("windows")}
                        className={`rounded-md px-3.5 py-1.5 font-mono text-xs leading-none transition-colors ${
                          os === "windows"
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Windows
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(installCommand)}
                      className="group flex w-full items-center gap-3 rounded-b-lg border border-border bg-card/60 px-5 py-4 text-left font-mono text-[0.95rem] text-foreground backdrop-blur hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-colors"
                    >
                      <span className="select-none text-emerald-500">$</span>
                      <span className="min-w-0 flex-1 truncate">
                        {installCommand}
                      </span>
                      {copied ? (
                        <Check className="w-4 h-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
                      )}
                    </button>
                    {copied && (
                      <p className="text-xs text-emerald-500 mt-2 font-mono">
                        Copied to clipboard!
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Link
                    to="/docs/$"
                    params={{ _splat: "getting-started/quickstart" }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 transition-colors shadow-sm"
                  >
                    Quickstart (5 min)
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/docs/$"
                    params={{ _splat: "" }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-emerald-500 transition-colors underline underline-offset-4 decoration-border hover:decoration-emerald-500"
                  >
                    Read the Docs
                  </Link>
                  <Link
                    to="/docs/$"
                    params={{ _splat: "benchmarks" }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-emerald-500 transition-colors underline underline-offset-4 decoration-border hover:decoration-emerald-500"
                  >
                    Benchmarks
                  </Link>
                  <Link
                    to="/docs/$"
                    params={{ _splat: "comparisons" }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-emerald-500 transition-colors underline underline-offset-4 decoration-border hover:decoration-emerald-500"
                  >
                    Compare Languages
                  </Link>
                  <a
                    href="https://github.com/pace-lang/pace"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    GitHub
                  </a>
                </div>
              </div>

              {/* Right: Compact Hero Snippet */}
              <div className="overflow-hidden rounded-xl border border-border bg-[#0d1117] text-[#e6edf3] w-full min-w-0 shadow-2xl">
                <div className="flex items-center border-b border-white/10 gap-2.5 px-5 py-3.5 bg-white/5">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                  <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                  <div className="ml-2 text-xs font-mono text-zinc-400 flex items-center gap-2">
                    <Terminal className="w-3 h-3" />
                    hello.pace
                  </div>
                </div>
                <pre className="overflow-x-auto font-mono px-6 py-5 text-[0.9rem] leading-loose">
                  <code>
                    <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
                    <span className="text-[#d2a8ff]">greet</span>(name:{" "}
                    <span className="text-[#79c0ff]">string</span>, role:{" "}
                    <span className="text-[#79c0ff]">string</span>?) -&gt;{" "}
                    <span className="text-[#79c0ff]">string</span> {"{\n"}
                    {"  "}
                    <span className="text-[#ff7b72] font-semibold">let</span>{" "}
                    tag = role ??{" "}
                    <span className="text-[#a5d6ff]">"builder"</span>
                    {"\n  "}
                    <span className="text-[#ff7b72] font-semibold">return</span>{" "}
                    <span className="text-[#a5d6ff]">
                      {'"Hello, ${name} (${tag})!"'}
                    </span>
                    {"\n}\n\n"}
                    <span className="text-[#ff7b72] font-semibold">fn</span>{" "}
                    <span className="text-[#d2a8ff]">main</span>() {"{\n"}
                    {"  "}
                    <span className="text-[#ff7b72] font-semibold">let</span>{" "}
                    team = [<span className="text-[#a5d6ff]">"Alice"</span>,{" "}
                    <span className="text-[#a5d6ff]">"Bob"</span>,{" "}
                    <span className="text-[#a5d6ff]">"Cara"</span>]{"\n  "}
                    <span className="text-[#ff7b72] font-semibold">for</span>{" "}
                    member{" "}
                    <span className="text-[#ff7b72] font-semibold">in</span>{" "}
                    team {"{\n"}
                    {"    "}
                    <span className="text-[#ff7b72] font-semibold">if</span>{" "}
                    member == <span className="text-[#a5d6ff]">"Alice"</span>{" "}
                    {"{\n"}
                    {"      "}
                    <span className="text-[#d2a8ff]">println</span>(
                    <span className="text-[#d2a8ff]">greet</span>(member,{" "}
                    <span className="text-[#a5d6ff]">"lead"</span>))
                    {"\n    } "}
                    <span className="text-[#ff7b72] font-semibold">else</span>{" "}
                    {"{\n"}
                    {"      "}
                    <span className="text-[#d2a8ff]">println</span>(
                    <span className="text-[#d2a8ff]">greet</span>(member,{" "}
                    <span className="text-[#79c0ff]">null</span>))
                    {"\n    }\n  }\n}"}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Key Performance Metrics Strip */}
        <section className="relative z-10 border-b border-border bg-card/30">
          <div className="mx-auto w-full max-w-352 px-6 py-12 sm:px-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border/80 bg-card/70 px-6 py-5 text-center"
                >
                  <div className="font-mono text-3xl font-bold text-emerald-500">
                    {item.metric}
                  </div>
                  <div className="mt-1.5 font-semibold text-foreground text-sm">
                    {item.label}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {item.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Separated Language Tour Section */}
        <section className="relative z-10 border-b border-border">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold tracking-widest uppercase text-emerald-500">
                Code Showcase
              </p>
              <h2 className="mt-2 text-balance font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Expressive Across Every Paradigm
              </h2>
              <p className="mt-4 text-balance text-muted-foreground text-lg">
                Switch between examples to inspect real Pace v0.1.0 code—zero
                boilerplate, strict compile-time safety, and native C
                performance.
              </p>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-stretch">
              {/* Left Column: Example Name & Summary */}
              <div className="flex flex-col gap-3">
                {TOUR_TABS.map((t) => {
                  const isActive = tourTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTourTab(t.id)}
                      className={`group text-left rounded-xl border p-5 transition-all ${
                        isActive
                          ? "border-emerald-500/60 bg-emerald-500/8 shadow-sm"
                          : "border-border bg-card/60 hover:border-border/80 hover:bg-card"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`font-bold text-base transition-colors ${
                            isActive
                              ? "text-emerald-500"
                              : "text-foreground group-hover:text-emerald-500"
                          }`}
                        >
                          {t.label}
                        </span>
                        <span className="rounded-md border border-border bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {t.file}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {t.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Program Code */}
              <div className="overflow-hidden rounded-2xl border border-border bg-[#0d1117] text-[#e6edf3] shadow-xl flex flex-col">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-white/5">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                    <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                    <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                    <div className="ml-2 text-xs font-mono text-zinc-400 flex items-center gap-2">
                      <Terminal className="w-3 h-3" />
                      {activeTour.file}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyTour}
                    aria-label="Copy example code"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-mono text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
                  >
                    {copiedTour ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="flex-1 overflow-x-auto font-mono px-6 py-5 text-[0.9rem] leading-loose">
                  <TourCodeBlock tab={tourTab} />
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="border-b border-border relative z-10 bg-muted/10">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold tracking-widest uppercase text-indigo-500">
                Architecture
              </p>
              <h2 className="mt-2 text-balance font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Built for Clarity &amp; Raw Native Speed
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground">
                Zero garbage-collector stalls, explicit error and null handling,
                stack-promoted objects, and an isolated actor runtime.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-border bg-card p-8 text-center">
                <p className="text-xs font-semibold tracking-widest uppercase text-emerald-500">
                  Safety
                </p>
                <h3 className="mt-3 font-bold text-xl text-foreground">
                  Strict Null &amp; Error Safety
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Non-nullable by default with{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    T?
                  </code>
                  , optional chaining{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    ?.
                  </code>
                  ,{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    Result&lt;T, E&gt;
                  </code>{" "}
                  with{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    ?
                  </code>{" "}
                  propagation, and exhaustive enum matching.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-8 text-center">
                <p className="text-xs font-semibold tracking-widest uppercase text-indigo-500">
                  Performance
                </p>
                <h3 className="mt-3 font-bold text-xl text-foreground">
                  Zero-Pause ARC &amp; Value Structs
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Deterministic lexical RAII and MIR Escape Analysis compile to
                  native{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    -O3
                  </code>{" "}
                  C powered by{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    mimalloc
                  </code>
                  —eliminating stop-the-world GC latency spikes.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-8 text-center">
                <p className="text-xs font-semibold tracking-widest uppercase text-rose-500">
                  Concurrency
                </p>
                <h3 className="mt-3 font-bold text-xl text-foreground">
                  Isolated Actors &amp; Fibers
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  State-isolated{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    actor
                  </code>{" "}
                  mailboxes with batch draining and lazy stackful{" "}
                  <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    async/await
                  </code>{" "}
                  fibers let apps scale across cores safely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Live Benchmarks Section */}
        <section className="relative z-10 border-b border-border">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center mb-10">
              <p className="text-sm font-semibold tracking-widest uppercase text-emerald-500">
                Real Hardware Numbers
              </p>
              <h2 className="mt-2 font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Native Speed Without Compromise
              </h2>
              <p className="mt-3 text-muted-foreground">
                Measured directly against Rust, Zig, Go, Dart AOT, Java, and
                Python on the exact same machine via{" "}
                <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                  benchmarks/pace_bench.py
                </code>
                .
              </p>
            </div>

            <BenchmarkShowcase />

            <div className="mt-8 flex justify-center">
              <Link
                to="/docs/$"
                params={{ _splat: "benchmarks" }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-500 hover:underline"
              >
                Read the Full Benchmark Report
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* How Pace Compares */}
        <section className="relative z-10 border-b border-border bg-muted/15">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="mx-auto max-w-3xl text-center mb-10">
              <p className="text-sm font-semibold tracking-widest uppercase text-indigo-500">
                Language Design
              </p>
              <h2 className="mt-2 font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                How Pace Compares
              </h2>
              <p className="mt-3 text-muted-foreground">
                Clean scripting ergonomics paired with native zero-pause
                performance.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs font-mono uppercase text-muted-foreground">
                    <th className="px-6 py-4">Capability</th>
                    <th className="px-6 py-4 text-emerald-500">Pace v0.1.0</th>
                    <th className="px-6 py-4">Rust</th>
                    <th className="px-6 py-4">Go</th>
                    <th className="px-6 py-4">Dart AOT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-muted/20">
                      <td className="px-6 py-4 font-medium text-foreground">
                        {row.feature}
                      </td>
                      <td className="px-6 py-4 font-medium text-emerald-500">
                        {row.pace}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {row.rust}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {row.go}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {row.dart}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 flex justify-center">
              <Link
                to="/docs/$"
                params={{ _splat: "comparisons" }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-500 hover:underline"
              >
                Explore Detailed Language Comparisons
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Batteries Included Toolchain */}
        <section className="relative z-10 border-b border-border">
          <div className="mx-auto w-full max-w-352 px-6 py-24 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-bold text-3xl md:text-4xl tracking-tight text-foreground">
                Everything Included in One Binary
              </h2>
              <p className="mt-3 text-muted-foreground">
                Compiler, formatter, linter, test runner, LSP, and SemVer
                package manager built directly into{" "}
                <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                  pace
                </code>
                .
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Link
                to="/docs/$"
                params={{ _splat: "advanced/modules-and-imports" }}
                className="group rounded-2xl border border-border bg-card p-6 text-center hover:border-emerald-500/50 transition-colors"
              >
                <Layers className="w-6 h-6 text-emerald-500 mb-4 mx-auto" />
                <h3 className="font-bold text-foreground group-hover:text-emerald-500 transition-colors">
                  Selective Modules
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Clean <code className="font-mono text-xs">show</code> /{" "}
                  <code className="font-mono text-xs">hide</code> filters,{" "}
                  <code className="font-mono text-xs">export import</code>{" "}
                  barrels, and full cycle-chain diagnostics.
                </p>
              </Link>

              <Link
                to="/docs/$"
                params={{ _splat: "stdlib/io" }}
                className="group rounded-2xl border border-border bg-card p-6 text-center hover:border-emerald-500/50 transition-colors"
              >
                <Cpu className="w-6 h-6 text-indigo-500 mb-4 mx-auto" />
                <h3 className="font-bold text-foreground group-hover:text-emerald-500 transition-colors">
                  Rich Standard Library
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Built-in <code className="font-mono text-xs">io</code>,{" "}
                  <code className="font-mono text-xs">Path</code>,{" "}
                  <code className="font-mono text-xs">process.run</code>,{" "}
                  <code className="font-mono text-xs">env</code>,{" "}
                  <code className="font-mono text-xs">OS</code>,{" "}
                  <code className="font-mono text-xs">math</code>, and string
                  parsing.
                </p>
              </Link>

              <Link
                to="/docs/$"
                params={{ _splat: "getting-started/testing" }}
                className="group rounded-2xl border border-border bg-card p-6 text-center hover:border-emerald-500/50 transition-colors"
              >
                <ShieldCheck className="w-6 h-6 text-amber-500 mb-4 mx-auto" />
                <h3 className="font-bold text-foreground group-hover:text-emerald-500 transition-colors">
                  Parallel Test Runner
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Zero-config{" "}
                  <code className="font-mono text-xs">test/*.pace</code> suites
                  with content-addressed binary caching and{" "}
                  <code className="font-mono text-xs">std/test</code> diffs.
                </p>
              </Link>

              <Link
                to="/docs/$"
                params={{ _splat: "getting-started/package-management" }}
                className="group rounded-2xl border border-border bg-card p-6 text-center hover:border-emerald-500/50 transition-colors"
              >
                <Package className="w-6 h-6 text-rose-500 mb-4 mx-auto" />
                <h3 className="font-bold text-foreground group-hover:text-emerald-500 transition-colors">
                  SemVer Package Manager
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Cache-first{" "}
                  <code className="font-mono text-xs">pace.lock</code>, diamond
                  conflict checking,{" "}
                  <code className="font-mono text-xs">outdated</code>,{" "}
                  <code className="font-mono text-xs">update</code>, and{" "}
                  <code className="font-mono text-xs">publish --dry-run</code>.
                </p>
              </Link>
            </div>

            <div className="mt-10 flex justify-center">
              <Link
                to="/docs/$"
                params={{ _splat: "cookbook" }}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground hover:border-emerald-500/50 hover:text-emerald-500 transition-colors"
              >
                <Zap className="w-4 h-4 text-emerald-500" />
                Browse Complete Examples &amp; Cookbook
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Global Footer */}
        <footer className="w-full border-t border-border bg-card/30 z-10">
          <div className="mx-auto w-full max-w-352 px-6 py-16 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
              {/* Brand & Tagline */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="Pace Logo" className="w-7 h-7" />
                  <span className="text-lg font-bold tracking-tight text-foreground">
                    Pace<span className="text-emerald-500">.</span>
                  </span>
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                  The statically typed, natively compiled language that feels
                  like scripting—zero GC pauses, strict null safety, and
                  isolated actors.
                </p>
                <div className="flex items-center gap-4 pt-1 text-muted-foreground">
                  <a
                    href="https://github.com/pace-lang/pace"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Pace on GitHub"
                    className="hover:text-foreground transition-colors text-xs font-mono"
                  >
                    GitHub
                  </a>
                  <a
                    href="https://pace-registry.pace-lang.workers.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Pace Package Registry"
                    className="hover:text-emerald-500 transition-colors text-xs font-mono"
                  >
                    Registry
                  </a>
                  <a
                    href="/rss.xml"
                    aria-label="Pace Blog RSS"
                    className="hover:text-foreground transition-colors text-xs font-mono"
                  >
                    RSS
                  </a>
                </div>
              </div>

              {/* Docs */}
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
                      params={{ _splat: "getting-started/installation" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Installation
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "cookbook" }}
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

              {/* Toolkit */}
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
                      CLI &amp; Migration
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "getting-started/package-management" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Package Manager
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "getting-started/testing" }}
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
                      params={{ _splat: "benchmarks" }}
                      className="hover:text-foreground transition-colors"
                    >
                      Benchmarks
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Ecosystem */}
              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Ecosystem
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <a
                      href="https://pace-registry.pace-lang.workers.dev/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-emerald-500 transition-colors"
                    >
                      Package Registry
                    </a>
                  </li>
                  <li>
                    <Link
                      to="/docs/$"
                      params={{ _splat: "comparisons" }}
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
                </ul>
              </div>

              {/* Project */}
              <div>
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Project
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li>
                    <Link
                      to="/blog/$"
                      params={{ _splat: "v0-1-0-release" }}
                      className="hover:text-foreground transition-colors"
                    >
                      v0.1.0 Release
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
                  <li>
                    <a
                      href="https://github.com/pace-lang/pace/blob/main/LICENSE"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground transition-colors"
                    >
                      License
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-14 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
              <p>&copy; 2026 Pace Language Contributors. All rights reserved.</p>
              <span className="font-mono text-muted-foreground/80">v0.1.0</span>
            </div>
          </div>
        </footer>
      </main>
    </HomeLayout>
  );
}
