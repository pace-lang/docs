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
      "Pace ranks #1 across all tested languages at 0.788 ms / 18.03 MB (128.1 KB binary) — ahead of Rust with black_box (1.464 ms), Zig (1.554 ms), Go (1.861 ms), and Dart (3.061 ms).",
    entries: [
      {
        lang: "Pace",
        execMs: 0.788,
        rssMb: 18.03,
        compileMs: 113.2,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Rust", execMs: 1.464, rssMb: 18.03, compileMs: 65.9 },
      { lang: "Zig", execMs: 1.554, rssMb: 18.03, compileMs: 13355.4 },
      { lang: "Go", execMs: 1.861, rssMb: 18.03, compileMs: 110.8 },
      { lang: "Dart AOT", execMs: 3.061, rssMb: 18.03, compileMs: 1379.3 },
      { lang: "Java", execMs: 24.938, rssMb: 42.89, compileMs: 461.1 },
      { lang: "Python", execMs: 161.863, rssMb: 18.03, compileMs: null },
    ],
  },
  {
    id: "fibonacci",
    label: "Fibonacci (35)",
    title: "Recursive Fibonacci (fib(35))",
    subtitle:
      "Deep recursive function call throughput, stack frame creation, and leaf returns.",
    takeaway:
      "Pace ranks #1 across all tested languages at 15.920 ms (119.4 ms compile) — ahead of Rust (23.922 ms), Zig (24.340 ms), Go (46.943 ms), and Dart AOT (65.879 ms).",
    entries: [
      {
        lang: "Pace",
        execMs: 15.92,
        rssMb: 18.03,
        compileMs: 119.4,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Rust", execMs: 23.922, rssMb: 18.03, compileMs: 69.2 },
      { lang: "Zig", execMs: 24.34, rssMb: 18.03, compileMs: 13534.4 },
      { lang: "Go", execMs: 46.943, rssMb: 18.03, compileMs: 125.4 },
      { lang: "Java", execMs: 54.916, rssMb: 37.83, compileMs: 491.8 },
      { lang: "Dart AOT", execMs: 65.879, rssMb: 18.03, compileMs: 1459.2 },
      { lang: "Python", execMs: 962.282, rssMb: 18.03, compileMs: null },
    ],
  },
  {
    id: "maps",
    label: "Maps (10K)",
    title: "Hash Maps (N = 10,000 Ops)",
    subtitle:
      "Open-addressing linear-probing hash table insertions and lookups (SplitMix64 / FNV-1a).",
    takeaway:
      "Pace completes 10K insertions and 10K lookups in 2.273 ms — faster than Go (2.713 ms), Dart (3.392 ms), Python (14.647 ms), and Java (23.616 ms).",
    entries: [
      { lang: "Zig", execMs: 1.247, rssMb: 18.03, compileMs: 14481.9 },
      { lang: "Rust", execMs: 1.689, rssMb: 18.03, compileMs: 197.1 },
      {
        lang: "Pace",
        execMs: 2.273,
        rssMb: 18.03,
        compileMs: 106.6,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Go", execMs: 2.713, rssMb: 18.03, compileMs: 131.6 },
      { lang: "Dart AOT", execMs: 3.392, rssMb: 18.03, compileMs: 1492.5 },
      { lang: "Python", execMs: 14.647, rssMb: 18.03, compileMs: null },
      { lang: "Java", execMs: 23.616, rssMb: 39.92, compileMs: 539.4 },
    ],
  },
  {
    id: "startup",
    label: "Startup",
    title: "Cold Process Startup Time",
    subtitle:
      "Process spawn, minimal runtime initialization (lazy actor pool), and clean exit.",
    takeaway:
      "0.919 ms cold startup (123.3 ms compile, 128.1 KB binary) — close to Rust (0.801 ms) and 1.5× faster than Go (1.352 ms).",
    entries: [
      { lang: "Zig", execMs: 0.452, rssMb: 18.03, compileMs: 154.2 },
      { lang: "Rust", execMs: 0.801, rssMb: 18.03, compileMs: 64.5 },
      {
        lang: "Pace",
        execMs: 0.919,
        rssMb: 18.03,
        compileMs: 123.3,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Go", execMs: 1.352, rssMb: 18.03, compileMs: 91.8 },
      { lang: "Dart AOT", execMs: 2.854, rssMb: 18.03, compileMs: 1420.8 },
      { lang: "Python", execMs: 13.549, rssMb: 18.03, compileMs: null },
      { lang: "Java", execMs: 18.236, rssMb: 37.48, compileMs: 467.2 },
    ],
  },
  {
    id: "strings",
    label: "Strings (10K)",
    title: "StringBuilder Concatenation (N = 10,000 Appends)",
    subtitle:
      "Contiguous UTF-8 buffer growth, copying, and mimalloc heap efficiency.",
    takeaway:
      "Pace concatenates 10,000 chunks in 1.603 ms (1.698 ms p99) — virtually tied with Go (1.529 ms) and 1.85× faster than Dart (2.966 ms).",
    entries: [
      { lang: "Zig", execMs: 0.518, rssMb: 17.8, compileMs: 15687.6 },
      { lang: "Rust", execMs: 1.054, rssMb: 17.8, compileMs: 88.8 },
      { lang: "Go", execMs: 1.529, rssMb: 17.8, compileMs: 144.4 },
      {
        lang: "Pace",
        execMs: 1.603,
        rssMb: 17.8,
        compileMs: 138.5,
        highlight: true,
        note: "138.2 KB binary",
      },
      { lang: "Dart AOT", execMs: 2.966, rssMb: 17.8, compileMs: 1603.9 },
      { lang: "Python", execMs: 16.163, rssMb: 17.8, compileMs: null },
      { lang: "Java", execMs: 21.789, rssMb: 37.88, compileMs: 564.5 },
    ],
  },
  {
    id: "actors",
    label: "Actor Fanout (100K)",
    title: "Actor Fanout Pool (8 Workers × 12.5K Tasks = 100K Tasks)",
    subtitle:
      "Multi-threaded actor worker pool dispatching 100,000 tasks across 8 workers vs Rust threads, Go goroutines, Dart Isolates, and Java VirtualThreads.",
    takeaway:
      "Pace finishes in 1.943 ms (144.1 KB binary, 273.9 ms compile) — 2.8× faster than Dart Isolates (5.357 ms) and 16.9× faster than Java VirtualThreads.",
    entries: [
      { lang: "Go", execMs: 1.419, rssMb: 18.03, compileMs: 391.8 },
      { lang: "Rust", execMs: 1.799, rssMb: 18.03, compileMs: 747.4 },
      {
        lang: "Pace",
        execMs: 1.943,
        rssMb: 18.03,
        compileMs: 273.9,
        highlight: true,
        note: "144.1 KB binary",
      },
      { lang: "Dart AOT", execMs: 5.357, rssMb: 18.03, compileMs: 1648.6 },
      { lang: "Java", execMs: 32.92, rssMb: 42.1, compileMs: 562.0 },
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
            Lower is better · Median of 5 runs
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
          1.100.1, zig 0.17.1, go 1.27.4, Dart 3.14.3, Java 27.0.1, Python
          3.15.3
        </p>
      </div>
    </div>
  );
}
