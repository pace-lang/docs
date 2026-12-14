import { useState } from "react";

type BenchmarkKey =
  | "classes"
  | "fibonacci"
  | "maps"
  | "startup"
  | "strings"
  | "actors";

interface BenchmarkEntry {
  lang: string;
  execMs: number;
  rssMb: number;
  compileMs: number | null;
  highlight?: boolean;
  note?: string;
}

interface BenchmarkSuite {
  id: BenchmarkKey;
  label: string;
  title: string;
  subtitle: string;
  takeaway: string;
  entries: BenchmarkEntry[];
}

const SUITES: BenchmarkSuite[] = [
  {
    id: "classes",
    label: "Classes (1M)",
    title: "Object Allocation & Classes (N = 1,000,000)",
    subtitle:
      "Small object construction, method dispatch, MIR Escape Analysis stack promotion, and ARC elision.",
    takeaway:
      "Pace completes 1M class operations in 1.938 ms / 17.86 MB (128.1 KB binary) — matching Zig (1.933 ms) and ahead of Go (2.120 ms), Rust with black_box (3.211 ms), and Dart (3.375 ms).",
    entries: [
      { lang: "Zig", execMs: 1.933, rssMb: 17.86, compileMs: 15639.8 },
      {
        lang: "Pace v0.1.0",
        execMs: 1.938,
        rssMb: 17.86,
        compileMs: 105.5,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Go", execMs: 2.12, rssMb: 17.86, compileMs: 42.9 },
      { lang: "Rust", execMs: 3.211, rssMb: 17.86, compileMs: 124.3 },
      { lang: "Dart AOT", execMs: 3.375, rssMb: 17.86, compileMs: 1341.2 },
      { lang: "Java", execMs: 28.656, rssMb: 42.82, compileMs: 524.8 },
      { lang: "Python", execMs: 149.929, rssMb: 17.86, compileMs: null },
    ],
  },
  {
    id: "fibonacci",
    label: "Fibonacci (35)",
    title: "Recursive Fibonacci (fib(35))",
    subtitle:
      "Deep recursive function call throughput, stack frame creation, and leaf returns.",
    takeaway:
      "Pace ranks #1 across all tested languages at 17.075 ms (62.7 ms compile) — ahead of Zig (21.624 ms), Rust (27.163 ms), Go (42.352 ms), and Dart AOT (62.386 ms).",
    entries: [
      {
        lang: "Pace v0.1.0",
        execMs: 17.075,
        rssMb: 17.86,
        compileMs: 62.7,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Zig", execMs: 21.624, rssMb: 17.86, compileMs: 15378.7 },
      { lang: "Rust", execMs: 27.163, rssMb: 17.86, compileMs: 76.2 },
      { lang: "Go", execMs: 42.352, rssMb: 17.86, compileMs: 44.0 },
      { lang: "Java", execMs: 51.3, rssMb: 37.99, compileMs: 523.0 },
      { lang: "Dart AOT", execMs: 62.386, rssMb: 17.86, compileMs: 1331.8 },
      { lang: "Python", execMs: 857.106, rssMb: 17.86, compileMs: null },
    ],
  },
  {
    id: "maps",
    label: "Maps (10K)",
    title: "Hash Maps (N = 10,000 Ops)",
    subtitle:
      "Open-addressing linear-probing hash table insertions and lookups (SplitMix64 / FNV-1a).",
    takeaway:
      "Pace completes 10K insertions and 10K lookups in 3.958 ms — faster than Dart (4.722 ms), Python (14.752 ms), and Java (25.233 ms).",
    entries: [
      { lang: "Zig", execMs: 1.243, rssMb: 17.86, compileMs: 14551.9 },
      { lang: "Rust", execMs: 2.321, rssMb: 17.86, compileMs: 275.6 },
      { lang: "Go", execMs: 2.89, rssMb: 17.86, compileMs: 45.4 },
      {
        lang: "Pace v0.1.0",
        execMs: 3.958,
        rssMb: 17.86,
        compileMs: 96.6,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Dart AOT", execMs: 4.722, rssMb: 17.86, compileMs: 1351.3 },
      { lang: "Python", execMs: 14.752, rssMb: 17.86, compileMs: null },
      { lang: "Java", execMs: 25.233, rssMb: 39.91, compileMs: 567.9 },
    ],
  },
  {
    id: "startup",
    label: "Startup",
    title: "Cold Process Startup Time",
    subtitle:
      "Process spawn, minimal runtime initialization (lazy actor pool), and clean exit.",
    takeaway:
      "1.193 ms cold startup (76.6 ms compile, 128.1 KB binary) — matching Rust (1.176 ms) and 2× faster than Go (2.378 ms).",
    entries: [
      { lang: "Zig", execMs: 0.759, rssMb: 17.98, compileMs: 206.7 },
      { lang: "Rust", execMs: 1.176, rssMb: 17.98, compileMs: 86.3 },
      {
        lang: "Pace v0.1.0",
        execMs: 1.193,
        rssMb: 17.98,
        compileMs: 76.6,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Go", execMs: 2.378, rssMb: 17.98, compileMs: 46.7 },
      { lang: "Dart AOT", execMs: 4.86, rssMb: 17.98, compileMs: 2153.7 },
      { lang: "Python", execMs: 23.059, rssMb: 17.98, compileMs: null },
      { lang: "Java", execMs: 34.689, rssMb: 37.23, compileMs: 729.4 },
    ],
  },
  {
    id: "strings",
    label: "Strings (10K)",
    title: "StringBuilder Concatenation (N = 10,000 Appends)",
    subtitle:
      "Contiguous UTF-8 buffer growth, copying, and mimalloc heap efficiency.",
    takeaway:
      "Pace concatenates 10,000 chunks in 2.488 ms — faster than Go (3.368 ms), Dart (3.373 ms), Python, and Java.",
    entries: [
      { lang: "Zig", execMs: 0.569, rssMb: 17.98, compileMs: 15415.9 },
      { lang: "Rust", execMs: 1.793, rssMb: 17.98, compileMs: 142.8 },
      {
        lang: "Pace v0.1.0",
        execMs: 2.488,
        rssMb: 17.98,
        compileMs: 102.8,
        highlight: true,
        note: "138.2 KB binary",
      },
      { lang: "Go", execMs: 3.368, rssMb: 17.98, compileMs: 80.4 },
      { lang: "Dart AOT", execMs: 3.373, rssMb: 17.98, compileMs: 1345.2 },
      { lang: "Python", execMs: 13.584, rssMb: 17.98, compileMs: null },
      { lang: "Java", execMs: 20.53, rssMb: 38.2, compileMs: 551.1 },
    ],
  },
  {
    id: "actors",
    label: "Actor Fanout (100K)",
    title: "Actor Fanout Pool (8 Workers × 12.5K Tasks = 100K Tasks)",
    subtitle:
      "Multi-threaded actor worker pool dispatching 100,000 tasks across 8 workers vs Rust threads, Go goroutines, Dart Isolates, and Java VirtualThreads.",
    takeaway:
      "Pace v0.1.0 finishes in 3.948 ms (144.1 KB binary, 247.6 ms compile) — 3.0x faster than Dart Isolates (11.843 ms) and 18.6x faster than Java VirtualThreads.",
    entries: [
      { lang: "Rust", execMs: 2.729, rssMb: 17.86, compileMs: 516.5 },
      { lang: "Go", execMs: 3.317, rssMb: 17.86, compileMs: 82.1 },
      {
        lang: "Pace v0.1.0",
        execMs: 3.948,
        rssMb: 17.86,
        compileMs: 247.6,
        highlight: true,
        note: "144.1 KB binary",
      },
      { lang: "Dart AOT", execMs: 11.843, rssMb: 17.86, compileMs: 2536.2 },
      { lang: "Java", execMs: 73.47, rssMb: 42.35, compileMs: 1016.9 },
    ],
  },
];

export function BenchmarkShowcase() {
  const [selected, setSelected] = useState<BenchmarkKey>("classes");
  const [metric, setMetric] = useState<"exec" | "table">("exec");

  const suite = SUITES.find((s) => s.id === selected) ?? SUITES[0];
  const minMs = Math.min(...suite.entries.map((e) => e.execMs));
  const maxLog = Math.max(
    ...suite.entries.map((e) => Math.log10(e.execMs / minMs + 1)),
  );

  return (
    <div className="my-6 rounded-2xl border border-border bg-card/70 shadow-xl overflow-hidden">
      {/* Workload Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {SUITES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                selected === s.id
                  ? "bg-emerald-500 text-white font-semibold shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-background/60 p-1">
          <button
            type="button"
            onClick={() => setMetric("exec")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              metric === "exec"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Chart
          </button>
          <button
            type="button"
            onClick={() => setMetric("table")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              metric === "table"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Full Metrics
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-foreground m-0">
              {suite.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1 mb-0">
              {suite.subtitle}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Lower is better · Median of 10 runs
          </span>
        </div>

        {metric === "exec" ? (
          <div className="space-y-3">
            {suite.entries.map((entry) => {
              const logVal = Math.log10(entry.execMs / minMs + 1);
              const pct =
                maxLog > 0 ? Math.max(8, (logVal / maxLog) * 100) : 100;
              const ratio = entry.execMs / minMs;

              return (
                <div
                  key={entry.lang}
                  className="grid grid-cols-[110px_1fr_92px] items-center gap-3"
                >
                  <div
                    className={`font-mono text-xs truncate ${
                      entry.highlight
                        ? "font-bold text-emerald-500"
                        : "text-foreground/85"
                    }`}
                  >
                    {entry.lang}
                  </div>
                  <div className="h-7 rounded-md bg-muted/60 overflow-hidden relative flex items-center">
                    <div
                      className={`h-full rounded-md transition-all duration-300 ${
                        entry.highlight
                          ? "bg-linear-to-r from-emerald-500 to-teal-400"
                          : "bg-slate-500/45 dark:bg-slate-400/35"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                    {ratio > 1.25 && (
                      <span className="ml-2 font-mono text-[11px] text-muted-foreground whitespace-nowrap pr-2">
                        {ratio >= 10
                          ? `${ratio.toFixed(0)}x`
                          : `${ratio.toFixed(2)}x`}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-right font-mono text-xs tabular-nums ${
                      entry.highlight
                        ? "font-bold text-emerald-500"
                        : "text-muted-foreground"
                    }`}
                  >
                    {entry.execMs >= 100
                      ? `${entry.execMs.toFixed(1)} ms`
                      : `${entry.execMs.toFixed(3)} ms`}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-mono uppercase text-muted-foreground">
                  <th className="py-2 pr-4">Language</th>
                  <th className="py-2 pr-4">Exec (Median)</th>
                  <th className="py-2 pr-4">Peak RSS</th>
                  <th className="py-2">Compile Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-mono text-xs">
                {suite.entries.map((entry) => (
                  <tr
                    key={entry.lang}
                    className={
                      entry.highlight
                        ? "bg-emerald-500/8 text-emerald-500 font-semibold"
                        : ""
                    }
                  >
                    <td className="py-2.5 pr-4">{entry.lang}</td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {entry.execMs.toFixed(3)} ms
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {entry.rssMb.toFixed(2)} MB
                    </td>
                    <td className="py-2.5 tabular-nums">
                      {entry.compileMs !== null
                        ? `${entry.compileMs.toFixed(1)} ms`
                        : "Interpreted"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs leading-relaxed text-foreground/90">
          <span className="font-semibold text-emerald-500">Takeaway: </span>
          {suite.takeaway}
        </div>
        <p className="mt-3 mb-0 text-[11px] font-mono text-muted-foreground">
          AMD Ryzen 7 7730U · 15 GiB RAM · Linux x86_64 · GCC -O3 (Pace), rustc
          1.100.0, zig 0.17.1, go 1.27.4, Dart 3.14.0, Java 27.0.1, Python
          3.15.2
        </p>
      </div>
    </div>
  );
}
