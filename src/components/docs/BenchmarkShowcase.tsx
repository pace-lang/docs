import { useState } from "react";

type BenchmarkKey =
  | "classes"
  | "fibonacci"
  | "loops"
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
      "Pace completes 1M class operations in 0.922 ms / 18.22 MB — ahead of Rust with black_box (1.660 ms), Go (2.294 ms), and Dart (3.294 ms).",
    entries: [
      {
        lang: "Pace v0.1.0",
        execMs: 0.922,
        rssMb: 18.22,
        compileMs: 116.2,
        highlight: true,
      },
      { lang: "Rust", execMs: 1.66, rssMb: 18.22, compileMs: 72.8 },
      { lang: "Go", execMs: 2.294, rssMb: 18.22, compileMs: 139.8 },
      { lang: "Dart AOT", execMs: 3.294, rssMb: 18.22, compileMs: 1623.3 },
      { lang: "Java", execMs: 29.619, rssMb: 42.72, compileMs: 554.2 },
      { lang: "Python", execMs: 176.022, rssMb: 18.22, compileMs: null },
    ],
  },
  {
    id: "fibonacci",
    label: "Fibonacci (35)",
    title: "Recursive Fibonacci (fib(35))",
    subtitle:
      "Deep recursive function call throughput, stack frame creation, and leaf returns.",
    takeaway:
      "Pace ranks #1 across all tested languages at 15.766 ms — 1.71x faster than Rust, 3.33x faster than Go, and 4.49x faster than Dart AOT.",
    entries: [
      {
        lang: "Pace v0.1.0",
        execMs: 15.766,
        rssMb: 18.22,
        compileMs: 132.2,
        highlight: true,
      },
      { lang: "Rust", execMs: 26.957, rssMb: 18.22, compileMs: 68.5 },
      { lang: "Go", execMs: 52.572, rssMb: 18.22, compileMs: 126.8 },
      { lang: "Java", execMs: 56.443, rssMb: 37.96, compileMs: 508.9 },
      { lang: "Dart AOT", execMs: 70.747, rssMb: 18.22, compileMs: 1548.0 },
      { lang: "Python", execMs: 1076.343, rssMb: 18.22, compileMs: null },
    ],
  },
  {
    id: "loops",
    label: "Loops (10M)",
    title: "Tight Integer Loops (N = 10,000,000)",
    subtitle:
      "Raw native instruction pipelining, register allocation, and branch prediction.",
    takeaway:
      "Pace executes 10M loop iterations in 0.887 ms — ahead of Rust (1.077 ms), 4.76x faster than Go, and 7.38x faster than Dart AOT.",
    entries: [
      { lang: "Zig", execMs: 0.569, rssMb: 15.63, compileMs: 16251.3 },
      {
        lang: "Pace v0.1.0",
        execMs: 0.887,
        rssMb: 15.63,
        compileMs: 96.3,
        highlight: true,
      },
      { lang: "Rust", execMs: 1.077, rssMb: 15.63, compileMs: 68.0 },
      { lang: "Go", execMs: 4.222, rssMb: 15.63, compileMs: 50.9 },
      { lang: "Dart AOT", execMs: 6.545, rssMb: 15.63, compileMs: 1639.6 },
      { lang: "Java", execMs: 28.0, rssMb: 38.0, compileMs: 601.7 },
      { lang: "Python", execMs: 464.78, rssMb: 15.63, compileMs: null },
    ],
  },
  {
    id: "maps",
    label: "Maps (10K)",
    title: "Hash Maps (N = 10,000 Ops)",
    subtitle:
      "Open-addressing linear-probing hash table insertions and lookups (SplitMix64 / FNV-1a).",
    takeaway:
      "Pace completes 10K insertions and 10K lookups in 2.437 ms — faster than Go (2.515 ms), Dart (3.729 ms), Python (16.909 ms), and Java (26.290 ms).",
    entries: [
      { lang: "Rust", execMs: 1.49, rssMb: 18.08, compileMs: 205.4 },
      {
        lang: "Pace v0.1.0",
        execMs: 2.437,
        rssMb: 18.08,
        compileMs: 115.5,
        highlight: true,
      },
      { lang: "Go", execMs: 2.515, rssMb: 18.08, compileMs: 132.8 },
      { lang: "Dart AOT", execMs: 3.729, rssMb: 18.08, compileMs: 1560.0 },
      { lang: "Python", execMs: 16.909, rssMb: 18.08, compileMs: null },
      { lang: "Java", execMs: 26.29, rssMb: 40.08, compileMs: 579.9 },
    ],
  },
  {
    id: "startup",
    label: "Startup",
    title: "Cold Process Startup Time",
    subtitle:
      "Process spawn, minimal runtime initialization (lazy actor pool), and clean exit.",
    takeaway:
      "Sub-millisecond 0.893 ms cold startup — ahead of Rust (0.920 ms), Go (1.438 ms), Dart (2.793 ms), Python, and JVM.",
    entries: [
      { lang: "Zig", execMs: 0.414, rssMb: 18.83, compileMs: 258.8 },
      {
        lang: "Pace v0.1.0",
        execMs: 0.893,
        rssMb: 18.83,
        compileMs: 106.5,
        highlight: true,
      },
      { lang: "Rust", execMs: 0.92, rssMb: 18.83, compileMs: 65.7 },
      { lang: "Go", execMs: 1.438, rssMb: 18.83, compileMs: 96.1 },
      { lang: "Dart AOT", execMs: 2.793, rssMb: 18.83, compileMs: 1582.2 },
      { lang: "Python", execMs: 13.95, rssMb: 18.83, compileMs: null },
      { lang: "Java", execMs: 19.477, rssMb: 37.27, compileMs: 516.5 },
    ],
  },
  {
    id: "strings",
    label: "Strings (10K)",
    title: "StringBuilder Concatenation (N = 10,000 Appends)",
    subtitle:
      "Contiguous UTF-8 buffer growth, copying, and mimalloc heap efficiency.",
    takeaway:
      "Pace concatenates 10,000 chunks in 1.410 ms — faster than Go (1.646 ms), Dart (2.844 ms), Python, and Java.",
    entries: [
      { lang: "Rust", execMs: 0.888, rssMb: 18.22, compileMs: 84.0 },
      {
        lang: "Pace v0.1.0",
        execMs: 1.41,
        rssMb: 18.22,
        compileMs: 121.4,
        highlight: true,
      },
      { lang: "Go", execMs: 1.646, rssMb: 18.22, compileMs: 132.3 },
      { lang: "Dart AOT", execMs: 2.844, rssMb: 18.22, compileMs: 1577.1 },
      { lang: "Python", execMs: 14.483, rssMb: 18.22, compileMs: null },
      { lang: "Java", execMs: 22.253, rssMb: 38.11, compileMs: 549.0 },
    ],
  },
  {
    id: "actors",
    label: "Actor Fanout (100K)",
    title: "Actor Fanout Pool (8 Workers × 12.5K Tasks = 100K Tasks)",
    subtitle:
      "Multi-threaded actor worker pool dispatching 100,000 tasks across 8 workers vs Go goroutines, Rust threads, Dart Isolates, and Java VirtualThreads.",
    takeaway:
      "Pace v0.1.0 finishes in 2.506 ms (188.2 KB binary, 214.9 ms compile) — matching Rust (2.554 ms) and 3.31x faster than Dart Isolates (8.292 ms).",
    entries: [
      { lang: "Go", execMs: 1.777, rssMb: 18.36, compileMs: 459.0 },
      {
        lang: "Pace v0.1.0",
        execMs: 2.506,
        rssMb: 18.36,
        compileMs: 214.9,
        highlight: true,
        note: "188.2 KB binary",
      },
      { lang: "Rust", execMs: 2.554, rssMb: 18.36, compileMs: 358.4 },
      { lang: "Dart AOT", execMs: 8.292, rssMb: 18.36, compileMs: 1960.9 },
      { lang: "Java", execMs: 53.183, rssMb: 42.64, compileMs: 750.6 },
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
