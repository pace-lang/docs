import { useEffect, useState } from "react";
import { Bot, Check, Copy, Terminal } from "lucide-react";

interface CliCommand {
  id: string;
  label: string;
  cmd: string;
  tag: string;
  lines: string[];
  description: string;
}

const COMMANDS: CliCommand[] = [
  {
    id: "new",
    label: "pace new",
    cmd: "pace new my_api",
    tag: "Scaffold",
    description: "Creates pace.toml, pace.lock, src/, test/, and git repo in milliseconds.",
    lines: [
      "Created project `my_api`",
      "  ├── pace.toml",
      "  ├── src/main.pace",
      "  └── test/main.pace",
      "Run `cd my_api && pace run` to get started.",
    ],
  },
  {
    id: "run",
    label: "pace run",
    cmd: "pace run",
    tag: "Build + Run",
    description: "Compiles to native C with content-addressed caching and runs immediately.",
    lines: [
      "Compiling my_api v0.1.0 (dev cache hit: std)",
      "Finished in 142ms",
      "Hello from Pace!",
    ],
  },
  {
    id: "check",
    label: "pace check --json",
    cmd: "pace check --json",
    tag: "AI-Ready",
    description: "Outputs compact single-line JSON ([] when clean) with line/column spans & fixes.",
    lines: [
      "[]",
      "# On error:",
      '[{"severity":"error","code":"E001","message":"Type mismatch","file":"src/main.pace","line":8,"column":10,"hint":"unwrap with ??"}]',
    ],
  },
  {
    id: "test",
    label: "pace test --json",
    cmd: "pace test --json",
    tag: "Batch Runner",
    description: "Runs native tests in parallel via a single-binary batch harness with JSON summary.",
    lines: [
      '{"passed":19,"failed":0,"duration_ms":412,"tests":[{"name":"json_test","status":"passed","duration_ms":18},{"name":"http_test","status":"passed","duration_ms":41}]}',
    ],
  },
  {
    id: "doc",
    label: "pace doc --json",
    cmd: "pace doc --json",
    tag: "Token-Light",
    description: "Extracts public API signatures without forcing AI agents to read full source files.",
    lines: [
      '{"name":"my_api","version":"0.1.0","items":[{"kind":"fn","name":"greet","signature":"fn greet(name: string, role: string?) -> string"}]}',
    ],
  },
  {
    id: "add",
    label: "pace add",
    cmd: "pace add stride sqlite",
    tag: "SemVer Pkg",
    description: "Resolves dependencies with SHA-256 lockfile verification and offline caching.",
    lines: [
      "Resolved stride v0.3.0 (sha256 verified)",
      "Resolved sqlite v1.0.0 (sha256 verified)",
      "Updated pace.lock — 2 packages installed.",
    ],
  },
];

export function CliExplorer() {
  const [selectedId, setSelectedId] = useState("check");
  const [visibleCount, setVisibleCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const active = COMMANDS.find((c) => c.id === selectedId) ?? COMMANDS[0];

  useEffect(() => {
    setVisibleCount(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    active.lines.forEach((_, idx) => {
      timers.push(setTimeout(() => setVisibleCount(idx + 1), 140 + idx * 140));
    });
    return () => timers.forEach(clearTimeout);
  }, [active]);

  const handleCopy = () => {
    navigator.clipboard.writeText(active.cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] items-stretch">
      <div className="flex flex-col gap-2">
        {COMMANDS.map((item) => {
          const isActive = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`group flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                isActive
                  ? "border-emerald-500/50 bg-emerald-500/10 shadow-sm"
                  : "border-border bg-card/60 hover:border-emerald-500/30 hover:bg-card"
              }`}
            >
              <span
                className={`font-mono text-sm font-medium ${
                  isActive ? "text-emerald-500" : "text-foreground"
                }`}
              >
                {item.label}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                  item.tag.includes("AI") || item.tag.includes("Token")
                    ? "bg-sky-500/10 text-sky-500"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {item.tag}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-[#0d1117] text-[#e6edf3] shadow-xl flex flex-col">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 bg-white/5">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            <Terminal className="w-3 h-3 ml-1.5" />
            <span>pace cli</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-mono text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="flex-1 p-5 font-mono text-[0.84rem] leading-relaxed overflow-x-auto">
          <div className="flex items-center gap-2 text-white mb-4">
            <span className="text-emerald-400 select-none">$</span>
            <span>{active.cmd}</span>
            <span className="inline-block w-2 h-4 bg-emerald-400 animate-pace-cursor" />
          </div>
          <div className="space-y-1.5">
            {active.lines.slice(0, visibleCount).map((line, idx) => (
              <div
                key={`${active.id}-${idx}`}
                className={`animate-pace-panel-in whitespace-pre-wrap break-all ${
                  line.startsWith("#")
                    ? "text-zinc-500 mt-3"
                    : line.startsWith("[") || line.startsWith("{")
                      ? "text-sky-300"
                      : "text-emerald-300/90"
                }`}
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 bg-white/[0.02] px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-400">
          <span>{active.description}</span>
          <a
            href="/llms.txt"
            className="inline-flex items-center gap-1.5 text-sky-400 hover:underline font-mono shrink-0"
          >
            <Bot className="w-3.5 h-3.5" />
            /llms.txt
          </a>
        </div>
      </div>
    </div>
  );
}
