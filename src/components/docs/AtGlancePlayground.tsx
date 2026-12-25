import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from "lucide-react";
import { PaceCode } from "./PaceCode";

type OutputMode = "output" | "json" | "flow";

interface Scenario {
  id: string;
  label: string;
  status: "pass" | "error";
  code: string;
  errorLine?: number;
  outputTitle: string;
  output: string;
  json: string;
  flow: string[];
  explanation: string;
}

interface Lesson {
  id: string;
  title: string;
  badge: string;
  file: string;
  summary: string;
  scenarios: Scenario[];
}

const LESSONS: Lesson[] = [
  {
    id: "null-safety",
    title: "Null Safety (T?)",
    badge: "Compile-Time",
    file: "src/user.pace",
    summary:
      "Toggle between valid handling and a direct null return to see how Pace catches null bugs before producing a binary.",
    scenarios: [
      {
        id: "safe",
        label: "With ?? fallback",
        status: "pass",
        code: `struct User {
  let name: string
  let email: string?
}

fn contact(u: User) -> string {
  // u.email is string? -> ?? narrows to string
  return u.email ?? "no-email@local"
}

fn main() {
  let alice = User(name: "Alice", email: null)
  println(contact(alice))
}`,
        outputTitle: "$ pace run",
        output: `no-email@local`,
        json: `[]`,
        flow: [
          "User.email is declared as string? — never implicitly null.",
          "u.email ?? \"no-email@local\" checks for null inline and narrows to string.",
          "Zero heap boxing — string? uses a nullable pointer niche.",
        ],
        explanation:
          "Because ?? guarantees a non-null string, contact() compiles cleanly with zero runtime crash risk.",
      },
      {
        id: "broken",
        label: "Direct return (breaks)",
        status: "error",
        errorLine: 8,
        code: `struct User {
  let name: string
  let email: string?
}

fn contact(u: User) -> string {
  // Error: cannot return string? where string is expected
  return u.email
}

fn main() {
  let alice = User(name: "Alice", email: null)
  println(contact(alice))
}`,
        outputTitle: "$ pace check",
        output: `[E001] Error: Type mismatch: expected 'string', found 'string?'.
 ╭─[ src/user.pace:8:10 ]
 │
 8 │   return u.email
   │          ───┬───
   │             ╰── unwrap with ?? or change return type to string?
───╯`,
        json: `[{"severity":"error","code":"E001","message":"Type mismatch: expected 'string', found 'string?'.","file":"src/user.pace","line":8,"column":10,"hint":"unwrap with ?? or change return type to string?"}]`,
        flow: [
          "pace-ty tracks optionality on every binding and struct field.",
          "Returning string? where string is expected triggers [E001] at compile time.",
          "--json emits a single-line diagnostic so humans and AI agents fix it in one turn.",
        ],
        explanation:
          "No binary is emitted until every nullable value is narrowed or propagated.",
      },
    ],
  },
  {
    id: "results",
    title: "Explicit Errors",
    badge: "Result<T, E>",
    file: "src/config.pace",
    summary:
      "Inspect how Result<T, E> flows with valid input, bad input, and what breaks when you ignore an error.",
    scenarios: [
      {
        id: "ok",
        label: 'parsePort("8080")',
        status: "pass",
        code: `fn parsePort(raw: string) -> Result<int, string> {
  let n = raw.trim().toInt()?
  if n < 1 || n > 65535 {
    return error("port out of range: \${n}")
  }
  return ok(n)
}

fn main() {
  let port = parsePort(" 8080 ") catch err {
    println("Config error: \${err}")
    return
  }
  println("Listening on :\${port}")
}`,
        outputTitle: "$ pace run",
        output: `Listening on :8080`,
        json: `[]`,
        flow: [
          "toInt()? returns error(...) early on invalid input, or unwraps int on success.",
          "Range check returns a typed error(string) — no hidden exception throwing.",
          "catch err { ... } recovers inline with exact type string.",
        ],
        explanation:
          "The happy path reads top-to-bottom while every error path stays explicit in the type signature.",
      },
      {
        id: "err",
        label: 'parsePort("99999")',
        status: "pass",
        code: `fn parsePort(raw: string) -> Result<int, string> {
  let n = raw.trim().toInt()?
  if n < 1 || n > 65535 {
    return error("port out of range: \${n}")
  }
  return ok(n)
}

fn main() {
  let port = parsePort("99999") catch err {
    println("Config error: \${err}")
    return
  }
  println("Listening on :\${port}")
}`,
        outputTitle: "$ pace run",
        output: `Config error: port out of range: 99999`,
        json: `[]`,
        flow: [
          "toInt()? succeeds and yields 99999.",
          "Range guard fails and returns error(\"port out of range: 99999\").",
          "Inline catch logs the error and returns cleanly with exit code 0.",
        ],
        explanation:
          "Errors are plain stack values (PaceResult) with zero stack-unwinding overhead.",
      },
      {
        id: "unhandled",
        label: "Ignored Result (breaks)",
        status: "error",
        errorLine: 7,
        code: `fn parsePort(raw: string) -> Result<int, string> {
  return raw.trim().toInt()
}

fn main() {
  // Error: Result<int, string> is not an int
  let port: int = parsePort("8080")
  println("Listening on :\${port}")
}`,
        outputTitle: "$ pace check",
        output: `[E001] Error: Type mismatch: expected 'int', found 'Result<int, string>'.
 ╭─[ src/config.pace:7:19 ]
 │
 7 │   let port: int = parsePort("8080")
   │                   ────────┬────────
   │                           ╰── handle with ?, catch err { ... }, or match
───╯`,
        json: `[{"severity":"error","code":"E001","message":"Type mismatch: expected 'int', found 'Result<int, string>'.","file":"src/config.pace","line":7,"column":19,"hint":"handle with ?, catch err { ... }, or match"}]`,
        flow: [
          "parsePort returns Result<int, string>, not int.",
          "Pace forbids silently discarding the error branch.",
          "Add ?, catch err { ... }, or exhaustive match to handle it.",
        ],
        explanation:
          "You cannot accidentally forget to handle a fallible call in Pace.",
      },
    ],
  },
  {
    id: "actors",
    title: "Actors & ARC",
    badge: "Zero GC",
    file: "src/worker.pace",
    summary:
      "See how isolated actors eliminate mutex boilerplate and how weak references break cycles deterministically.",
    scenarios: [
      {
        id: "actor",
        label: "Isolated actor",
        status: "pass",
        code: `actor Counter {
  var total: int = 0

  fn add(n: int) {
    self.total = self.total + n
  }

  fn get() -> int {
    return self.total
  }
}

async fn main() -> Future<Unit> {
  let c = Counter()
  c.add(10)
  c.add(32)
  let total = await c.get()
  println("Total: \${total}")
}`,
        outputTitle: "$ pace run",
        output: `Total: 42`,
        json: `[]`,
        flow: [
          "Counter() creates an isolated mailbox on the actor worker pool.",
          "c.add(10) and c.add(32) serialize safely without manual locks or mutexes.",
          "await c.get() yields the fiber cooperatively until the reply arrives.",
        ],
        explanation:
          "No locks, no data races, and no stop-the-world GC pauses under concurrent load.",
      },
      {
        id: "arc",
        label: "ARC + weak T?",
        status: "pass",
        code: `class Node {
  let name: string
  weak var parent: Node? = null

  fn init(name: string) {
    self.name = name
  }

  fn deinit() {
    println("dropped \${self.name}")
  }
}

fn main() {
  let root = Node("root")
  let child = Node("child")
  child.parent = root
}`,
        outputTitle: "$ pace run",
        output: `dropped child
dropped root`,
        json: `[]`,
        flow: [
          "weak var parent: Node? skips incrementing root's strong retain count.",
          "When main() ends, lexical ARC scopes release child and root immediately.",
          "fn deinit() runs deterministically in reverse order — zero GC pauses.",
        ],
        explanation:
          "Memory is freed the exact instant the scope exits, with weak breaking cycles cleanly.",
      },
    ],
  },
  {
    id: "http-ffi",
    title: "HTTP & C FFI",
    badge: "Native Speed",
    file: "src/server.pace",
    summary:
      "Built-in HTTP servers over epoll/kqueue/IOCP and zero-overhead C bindings with @link and @repr(C).",
    scenarios: [
      {
        id: "http",
        label: "HTTP JSON client",
        status: "pass",
        code: `import std.http show fetch

fn main() -> Result<Unit, string> {
  let res = fetch(
    "https://api.pacelang.dev/ping",
    method: "POST",
    body: {"ok": true}
  )?
  println("Status: \${res.status}")
  return ok()
}`,
        outputTitle: "$ pace build --release",
        output: `Status: 200
# Binary: ~305 KB | Startup: ~1.4 ms`,
        json: `[]`,
        flow: [
          "Selective import pulls only fetch from std.http.",
          "Native C11 TLS + vectored HTTP/1.1 framing handle the request on evented I/O.",
          "Release binary compiles with -O3 + mimalloc and links no external VM.",
        ],
        explanation:
          "Shipping a standalone HTTPS + JSON tool takes one import and compiles to a tiny binary.",
      },
      {
        id: "ffi",
        label: "Direct C FFI",
        status: "pass",
        code: `@link("sqlite3")
@header("sqlite3.h")
extern fn sqlite3_libversion() -> Ptr<c_char>

fn main() {
  unsafe {
    let ver = sqlite3_libversion()
    println("SQLite C lib: \${ver}")
  }
}`,
        outputTitle: "$ pace run",
        output: `SQLite C lib: 3.46.1
# Zero bridge overhead — direct C call`,
        json: `[]`,
        flow: [
          "@link(\"sqlite3\") and @header(\"sqlite3.h\") bind directly to the system C library.",
          "unsafe { ... } isolates raw pointer interop cleanly from safe Pace code.",
          "10K SQLite inserts + query benchmark: 5.99 ms (146.8 KB binary).",
        ],
        explanation:
          "Reuse battle-tested C libraries directly — or auto-generate bindings with pace bindgen.",
      },
    ],
  },
];

export function AtGlancePlayground({
  initialLesson = "null-safety",
  compact = false,
}: {
  initialLesson?: string;
  compact?: boolean;
}) {
  const defaultLesson =
    LESSONS.find((l) => l.id === initialLesson) ?? LESSONS[0];
  const [lessonId, setLessonId] = useState(defaultLesson.id);
  const lesson = LESSONS.find((l) => l.id === lessonId) ?? LESSONS[0];

  const [scenarioId, setScenarioId] = useState(lesson.scenarios[0].id);
  const scenario =
    lesson.scenarios.find((s) => s.id === scenarioId) ?? lesson.scenarios[0];

  const [mode, setMode] = useState<OutputMode>("output");
  const [activeStep, setActiveStep] = useState(0);
  const [copied, setCopied] = useState(false);

  // Auto-advance step animation when "How it flows" is active
  useEffect(() => {
    if (mode !== "flow") return;
    setActiveStep(0);
    const ids: ReturnType<typeof setTimeout>[] = [];
    for (let s = 1; s < scenario.flow.length; s++) {
      ids.push(setTimeout(() => setActiveStep(s), s * 650));
    }
    return () => ids.forEach(clearTimeout);
  }, [mode, lessonId, scenarioId, scenario.flow.length]);

  const selectLesson = (next: Lesson) => {
    setLessonId(next.id);
    setScenarioId(next.scenarios[0].id);
    setMode("output");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(scenario.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-card/50 shadow-2xl overflow-hidden not-prose transition-shadow hover:shadow-emerald-500/5">
      {/* Lesson Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border bg-muted/40 px-3 py-2.5">
        {LESSONS.map((l) => {
          const active = l.id === lesson.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => selectLesson(l)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
                active
                  ? "bg-background text-emerald-500 border border-emerald-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-foreground border border-transparent hover:bg-background/60"
              }`}
            >
              <span>{l.title}</span>
              <span
                className={`hidden sm:inline rounded px-1.5 py-0.5 font-mono text-[10px] ${
                  active
                    ? "bg-emerald-500/10 text-emerald-500"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {l.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lesson Summary + Scenario Toggle */}
      <div className="flex flex-col gap-3 border-b border-border bg-card/60 px-5 py-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {lesson.summary}
        </p>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {lesson.scenarios.map((s) => {
            const active = s.id === scenario.id;
            const isErr = s.status === "error";
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setScenarioId(s.id);
                  if (mode === "flow") setActiveStep(0);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-mono transition-all ${
                  active
                    ? isErr
                      ? "border-rose-500/60 bg-rose-500/10 text-rose-500 font-semibold"
                      : "border-emerald-500/60 bg-emerald-500/10 text-emerald-500 font-semibold"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {isErr ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Code + Interactive Output Panel */}
      <div
        key={`${lesson.id}-${scenario.id}`}
        className={`grid grid-cols-1 ${
          compact ? "lg:grid-cols-2" : "xl:grid-cols-2"
        } divide-y lg:divide-y-0 lg:divide-x divide-border animate-pace-panel-in`}
      >
        {/* Left: Highlighted Code Pane */}
        <div className="bg-[#0d1117] text-[#e6edf3] flex flex-col min-w-0">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 bg-white/5">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
              <Terminal className="w-3 h-3 ml-1.5" />
              <span>{lesson.file}</span>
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
          <PaceCode
            code={scenario.code}
            highlightErrorLine={scenario.errorLine}
          />
        </div>

        {/* Right: Output / JSON / Animated Flow Pane */}
        <div className="bg-[#0b0f14] text-zinc-200 flex flex-col min-w-0">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 bg-white/[0.03] gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMode("output")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono transition-colors ${
                  mode === "output"
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {scenario.status === "error" ? (
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
                Result
              </button>
              <button
                type="button"
                onClick={() => setMode("json")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono transition-colors ${
                  mode === "json"
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-sky-400" />
                --json
              </button>
              <button
                type="button"
                onClick={() => setMode("flow")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono transition-colors ${
                  mode === "flow"
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                How it flows
              </button>
            </div>
            {mode === "flow" ? (
              <button
                type="button"
                onClick={() => setActiveStep(0)}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-emerald-400 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Replay
              </button>
            ) : (
              <span className="hidden sm:inline font-mono text-[11px] text-zinc-500 truncate">
                {scenario.outputTitle}
              </span>
            )}
          </div>

          <div
            key={mode}
            className="flex-1 p-5 font-mono text-[0.82rem] leading-relaxed overflow-x-auto animate-pace-panel-in"
          >
            {mode === "output" && (
              <pre
                className={`whitespace-pre ${
                  scenario.status === "error"
                    ? "text-rose-300"
                    : "text-emerald-300"
                }`}
              >
                {scenario.output}
                <span className="inline-block w-2 h-4 ml-1 align-middle bg-current animate-pace-cursor" />
              </pre>
            )}
            {mode === "json" && (
              <pre className="whitespace-pre-wrap break-all text-sky-300">
                {scenario.json}
              </pre>
            )}
            {mode === "flow" && (
              <ul className="space-y-2.5 font-sans text-sm leading-relaxed">
                {scenario.flow.map((step, idx) => {
                  const revealed = idx <= activeStep;
                  const current = idx === activeStep;
                  return (
                    <li
                      key={step}
                      onClick={() => setActiveStep(idx)}
                      className={`cursor-pointer rounded-lg px-3.5 py-2.5 border transition-all duration-300 flex items-start gap-2.5 ${
                        current
                          ? "bg-emerald-500/10 border-emerald-500/40 text-white"
                          : revealed
                            ? "bg-white/[0.04] border-white/10 text-zinc-200"
                            : "bg-white/[0.02] border-white/5 text-zinc-500 opacity-55"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-mono ${
                          revealed
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-white/10 text-zinc-500"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="border-t border-white/10 bg-white/[0.02] px-5 py-3 text-xs text-zinc-400 leading-relaxed">
            <span
              className={`font-semibold mr-1.5 ${
                scenario.status === "error"
                  ? "text-rose-400"
                  : "text-emerald-400"
              }`}
            >
              {scenario.status === "error" ? "Caught at compile time:" : "Takeaway:"}
            </span>
            {scenario.explanation}
          </div>
        </div>
      </div>
    </div>
  );
}
