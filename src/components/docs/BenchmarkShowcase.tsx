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
      "Pace completes 1M class operations in 0.963 ms / 15.51 MB, matching Rust and outperforming Go (2.8x) and Dart (3.3x).",
    entries: [
      { lang: "Rust", execMs: 0.899, rssMb: 15.57, compileMs: 85.3 },
      {
        lang: "Pace v0.1.0",
        execMs: 0.963,
        rssMb: 15.51,
        compileMs: 121.6,
        highlight: true,
      },
      { lang: "Go", execMs: 2.654, rssMb: 15.63, compileMs: 246.9 },
      { lang: "Dart AOT", execMs: 3.197, rssMb: 15.63, compileMs: 1790.5 },
      { lang: "Java", execMs: 32.541, rssMb: 42.66, compileMs: 642.0 },
      { lang: "Python", execMs: 191.23, rssMb: 15.63, compileMs: null },
    ],
  },
  {
    id: "fibonacci",
    label: "Fibonacci (35)",
    title: "Recursive Fibonacci (fib(35))",
    subtitle:
      "Deep recursive function call throughput, stack frame creation, and leaf returns.",
    takeaway:
      "Pace ranks #1 across all 7 tested languages at 17.905 ms — 1.46x faster than Zig, 1.59x faster than Rust, and 2.87x faster than Go.",
    entries: [
      {
        lang: "Pace v0.1.0",
        execMs: 17.905,
        rssMb: 15.63,
        compileMs: 130.2,
        highlight: true,
      },
      { lang: "Zig", execMs: 26.081, rssMb: 15.63, compileMs: 16125.0 },
      { lang: "Rust", execMs: 28.522, rssMb: 15.63, compileMs: 87.0 },
      { lang: "Go", execMs: 51.377, rssMb: 15.63, compileMs: 51.8 },
      { lang: "Java", execMs: 60.952, rssMb: 37.87, compileMs: 561.3 },
      { lang: "Dart AOT", execMs: 73.716, rssMb: 15.63, compileMs: 1626.3 },
      { lang: "Python", execMs: 1097.631, rssMb: 15.63, compileMs: null },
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
      "Pace completes 10K insertions and 10K lookups in 2.840 ms — faster than Go (4.334 ms), Dart (4.997 ms), Python, and Java.",
    entries: [
      { lang: "Zig", execMs: 1.426, rssMb: 15.63, compileMs: 16589.3 },
      { lang: "Rust", execMs: 1.615, rssMb: 15.63, compileMs: 217.4 },
      {
        lang: "Pace v0.1.0",
        execMs: 2.84,
        rssMb: 15.63,
        compileMs: 107.5,
        highlight: true,
      },
      { lang: "Go", execMs: 4.334, rssMb: 15.63, compileMs: 54.9 },
      { lang: "Dart AOT", execMs: 4.997, rssMb: 15.63, compileMs: 1763.3 },
      { lang: "Python", execMs: 19.297, rssMb: 15.63, compileMs: null },
      { lang: "Java", execMs: 32.498, rssMb: 39.91, compileMs: 650.6 },
    ],
  },
  {
    id: "startup",
    label: "Startup",
    title: "Cold Process Startup Time",
    subtitle:
      "Process spawn, minimal runtime initialization (lazy actor pool), and clean exit.",
    takeaway:
      "Sub-millisecond 0.964 ms cold startup — ahead of Rust (1.003 ms), Go (1.770 ms), Dart (3.765 ms), Python, and JVM.",
    entries: [
      { lang: "Zig", execMs: 0.533, rssMb: 15.63, compileMs: 221.1 },
      {
        lang: "Pace v0.1.0",
        execMs: 0.964,
        rssMb: 15.63,
        compileMs: 122.9,
        highlight: true,
      },
      { lang: "Rust", execMs: 1.003, rssMb: 15.63, compileMs: 74.9 },
      { lang: "Go", execMs: 1.77, rssMb: 15.63, compileMs: 43.8 },
      { lang: "Dart AOT", execMs: 3.765, rssMb: 15.63, compileMs: 1857.1 },
      { lang: "Python", execMs: 23.177, rssMb: 15.63, compileMs: null },
      { lang: "Java", execMs: 25.59, rssMb: 37.39, compileMs: 636.4 },
    ],
  },
  {
    id: "strings",
    label: "Strings (10K)",
    title: "StringBuilder Concatenation (N = 10,000 Appends)",
    subtitle:
      "Contiguous UTF-8 buffer growth, copying, and mimalloc heap efficiency.",
    takeaway:
      "Pace concatenates 10,000 chunks in 2.362 ms — faster than Go (2.986 ms), Dart (3.589 ms), Python, and Java.",
    entries: [
      { lang: "Rust", execMs: 1.285, rssMb: 15.63, compileMs: 177.2 },
      {
        lang: "Pace v0.1.0",
        execMs: 2.362,
        rssMb: 15.63,
        compileMs: 158.2,
        highlight: true,
      },
      { lang: "Go", execMs: 2.986, rssMb: 15.63, compileMs: 64.7 },
      { lang: "Dart AOT", execMs: 3.589, rssMb: 15.63, compileMs: 1707.0 },
      { lang: "Python", execMs: 17.21, rssMb: 15.63, compileMs: null },
      { lang: "Java", execMs: 24.749, rssMb: 38.05, compileMs: 816.3 },
    ],
  },
  {
    id: "actors",
    label: "Actor Fanout (100K)",
    title: "Actor Fanout Pool (8 Workers × 12.5K Tasks = 100K Tasks)",
    subtitle:
      "Multi-threaded actor worker pool dispatching 100,000 tasks across 8 workers vs Go goroutines, Rust threads, Dart Isolates, and Java VirtualThreads.",
    takeaway:
      "Pace v0.1.0 finishes in 1.940 ms (184.2 KB binary, 136.8 ms compile) — nearly matching Go (1.408 ms) and Rust (1.834 ms), and 1.86x faster than Dart Isolates (3.606 ms).",
    entries: [
      { lang: "Go", execMs: 1.408, rssMb: 18.09, compileMs: 131.4 },
      { lang: "Rust", execMs: 1.834, rssMb: 18.09, compileMs: 294.8 },
      {
        lang: "Pace v0.1.0",
        execMs: 1.94,
        rssMb: 18.09,
        compileMs: 136.8,
        highlight: true,
        note: "184.2 KB binary",
      },
      { lang: "Dart AOT", execMs: 3.606, rssMb: 18.09, compileMs: 1660.0 },
      { lang: "Java", execMs: 42.25, rssMb: 42.28, compileMs: 557.8 },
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
