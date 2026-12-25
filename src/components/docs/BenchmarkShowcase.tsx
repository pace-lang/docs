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
      "Pace ranks #1 across all tested languages at 1.161 ms / 18.18 MB (128.1 KB binary) — ahead of Zig (1.475 ms), Rust (1.729 ms), Go (1.900 ms), and Dart AOT (2.974 ms).",
    entries: [
      {
        lang: "Pace",
        execMs: 1.161,
        rssMb: 18.18,
        compileMs: 109.1,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Zig", execMs: 1.475, rssMb: 18.18, compileMs: 13656.2 },
      { lang: "Rust", execMs: 1.729, rssMb: 18.18, compileMs: 78.9 },
      { lang: "Go", execMs: 1.9, rssMb: 18.18, compileMs: 38.8 },
      { lang: "Dart AOT", execMs: 2.974, rssMb: 18.18, compileMs: 1422.0 },
      { lang: "Java", execMs: 26.814, rssMb: 42.75, compileMs: 481.9 },
      { lang: "Python", execMs: 165.199, rssMb: 18.18, compileMs: null },
    ],
  },
  {
    id: "fibonacci",
    label: "Fibonacci (35)",
    title: "Recursive Fibonacci (fib(35))",
    subtitle:
      "Deep recursive function call throughput, stack frame creation, and leaf returns.",
    takeaway:
      "Pace ranks #1 across all tested languages at 15.478 ms (129.4 ms compile) — ahead of Zig (23.579 ms), Rust (25.825 ms), Go (45.579 ms), and Dart AOT (63.557 ms).",
    entries: [
      {
        lang: "Pace",
        execMs: 15.478,
        rssMb: 18.18,
        compileMs: 129.4,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Zig", execMs: 23.579, rssMb: 18.18, compileMs: 13242.6 },
      { lang: "Rust", execMs: 25.825, rssMb: 18.18, compileMs: 68.3 },
      { lang: "Go", execMs: 45.579, rssMb: 18.18, compileMs: 41.6 },
      { lang: "Java", execMs: 52.371, rssMb: 37.85, compileMs: 478.0 },
      { lang: "Dart AOT", execMs: 63.557, rssMb: 18.18, compileMs: 1403.9 },
      { lang: "Python", execMs: 954.697, rssMb: 18.18, compileMs: null },
    ],
  },
  {
    id: "maps",
    label: "Maps (10K)",
    title: "Hash Maps (N = 10,000 Ops)",
    subtitle:
      "Open-addressing linear-probing hash table insertions and lookups (SplitMix64 / FNV-1a).",
    takeaway:
      "Pace completes 10K insertions and 10K lookups in 2.054 ms — faster than Go (2.844 ms), Dart AOT (4.396 ms), Python (20.144 ms), and Java (29.745 ms).",
    entries: [
      { lang: "Zig", execMs: 1.557, rssMb: 18.18, compileMs: 18073.1 },
      { lang: "Rust", execMs: 1.729, rssMb: 18.18, compileMs: 241.4 },
      {
        lang: "Pace",
        execMs: 2.054,
        rssMb: 18.18,
        compileMs: 189.6,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Go", execMs: 2.844, rssMb: 18.18, compileMs: 50.4 },
      { lang: "Dart AOT", execMs: 4.396, rssMb: 18.18, compileMs: 1814.4 },
      { lang: "Python", execMs: 20.144, rssMb: 18.18, compileMs: null },
      { lang: "Java", execMs: 29.745, rssMb: 39.87, compileMs: 679.0 },
    ],
  },
  {
    id: "startup",
    label: "Startup",
    title: "Cold Process Startup Time",
    subtitle:
      "Process spawn, minimal runtime initialization (lazy actor pool), and clean exit.",
    takeaway:
      "1.425 ms cold startup (141.3 ms compile, 128.1 KB binary) — faster than Go (1.904 ms), Dart AOT (2.985 ms), Python (17.745 ms), and Java (23.684 ms).",
    entries: [
      { lang: "Zig", execMs: 0.556, rssMb: 18.18, compileMs: 194.0 },
      { lang: "Rust", execMs: 1.023, rssMb: 18.18, compileMs: 75.8 },
      {
        lang: "Pace",
        execMs: 1.425,
        rssMb: 18.18,
        compileMs: 141.3,
        highlight: true,
        note: "128.1 KB binary",
      },
      { lang: "Go", execMs: 1.904, rssMb: 18.18, compileMs: 46.0 },
      { lang: "Dart AOT", execMs: 2.985, rssMb: 18.18, compileMs: 1834.0 },
      { lang: "Python", execMs: 17.745, rssMb: 18.18, compileMs: null },
      { lang: "Java", execMs: 23.684, rssMb: 37.42, compileMs: 671.1 },
    ],
  },
  {
    id: "strings",
    label: "Strings (10K)",
    title: "StringBuilder Concatenation (N = 10,000 Appends)",
    subtitle:
      "Contiguous UTF-8 buffer growth, copying, and mimalloc heap efficiency.",
    takeaway:
      "Pace concatenates 10,000 chunks in 1.733 ms (142.2 KB binary) — faster than Go (1.820 ms) and 2.0× faster than Dart AOT (3.436 ms).",
    entries: [
      { lang: "Zig", execMs: 0.666, rssMb: 18.18, compileMs: 19091.8 },
      { lang: "Rust", execMs: 1.004, rssMb: 18.18, compileMs: 97.4 },
      {
        lang: "Pace",
        execMs: 1.733,
        rssMb: 18.18,
        compileMs: 154.0,
        highlight: true,
        note: "142.2 KB binary",
      },
      { lang: "Go", execMs: 1.82, rssMb: 18.18, compileMs: 54.6 },
      { lang: "Dart AOT", execMs: 3.436, rssMb: 18.18, compileMs: 1913.8 },
      { lang: "Python", execMs: 18.68, rssMb: 18.18, compileMs: null },
      { lang: "Java", execMs: 27.614, rssMb: 38.07, compileMs: 694.5 },
    ],
  },
  {
    id: "actors",
    label: "Actor Fanout (100K)",
    title: "Actor Fanout Pool (8 Workers × 12.5K Tasks = 100K Tasks)",
    subtitle:
      "Multi-threaded actor worker pool dispatching 100,000 tasks across 8 workers vs Rust threads, Go goroutines, Dart Isolates, and Java VirtualThreads.",
    takeaway:
      "Pace finishes in 1.733 ms (140.1 KB binary, 191.8 ms compile) — ahead of Rust (1.866 ms), 3.1× faster than Dart Isolates (5.456 ms), and 20.8× faster than Java VirtualThreads (36.000 ms).",
    entries: [
      { lang: "Go", execMs: 1.455, rssMb: 18.18, compileMs: 230.8 },
      {
        lang: "Pace",
        execMs: 1.733,
        rssMb: 18.18,
        compileMs: 191.8,
        highlight: true,
        note: "140.1 KB binary",
      },
      { lang: "Rust", execMs: 1.866, rssMb: 18.18, compileMs: 294.3 },
      { lang: "Dart AOT", execMs: 5.456, rssMb: 18.18, compileMs: 1771.4 },
      { lang: "Java", execMs: 36.0, rssMb: 42.13, compileMs: 567.1 },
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
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition-all duration-200 ${
                selected === s.id
                  ? "border-orange-500/45 bg-orange-500/12 text-orange-500 dark:text-orange-400 font-semibold shadow-sm"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-background/60"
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
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 ${
              metric === "exec"
                ? "bg-muted text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Chart
          </button>
          <button
            type="button"
            onClick={() => setMetric("table")}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 ${
              metric === "table"
                ? "bg-muted text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Full Metrics
          </button>
        </div>
      </div>

      <div key={`${selected}-${metric}`} className="p-6 animate-pace-panel-in">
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
                        ? "font-bold text-orange-500"
                        : "text-foreground/85"
                    }`}
                  >
                    {entry.lang}
                  </div>
                  <div className="h-7 rounded-md bg-muted/60 overflow-hidden relative flex items-center">
                    <div
                      className={`h-full rounded-md transition-all duration-300 ${
                        entry.highlight
                          ? "bg-linear-to-r from-amber-400 via-orange-500 to-rose-500"
                          : "bg-stone-500/40 dark:bg-stone-400/30"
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
                        ? "font-bold text-orange-500"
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
                        ? "bg-orange-500/8 text-orange-500 font-semibold"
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

        <div className="mt-5 rounded-xl border border-orange-500/25 bg-orange-500/5 px-4 py-3 text-xs leading-relaxed text-foreground/90">
          <span className="font-semibold text-orange-500">Takeaway: </span>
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
