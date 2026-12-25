import { useState } from "react";
import { PaceCode } from "./PaceCode";

type LangId = "pace" | "go" | "rust" | "ts";
type CaseId = "errors" | "http";

const COMPARE_CASES: Record<
  CaseId,
  {
    title: string;
    subtitle: string;
    paceNote: string;
    snippets: Record<LangId, { label: string; meta: string; code: string }>;
  }
> = {
  errors: {
    title: "Explicit Errors Without Boilerplate",
    subtitle: "Parse config safely with typed error propagation.",
    paceNote: "Stack Result<T, E>, ~144 KB binary, zero GC pauses",
    snippets: {
      pace: {
        label: "Pace",
        meta: "9 lines • No GC • No lifetimes",
        code: `fn parsePort(raw: string?) -> Result<int, string> {
  let text = raw ?? "8080"
  return text.trim().toInt()
}

fn main() {
  let port = parsePort("3000") catch err {
    println("Invalid: \${err}")
    return
  }
  println("Listening on :\${port}")
}`,
      },
      go: {
        label: "Go",
        meta: "18 lines • Tracing GC • ~2.3 MB",
        code: `func parsePort(raw *string) (int, error) {
  text := "8080"
  if raw != nil {
    text = *raw
  }
  port, err := strconv.Atoi(strings.TrimSpace(text))
  if err != nil {
    return 0, err
  }
  return port, nil
}

func main() {
  s := "3000"
  port, err := parsePort(&s)
  if err != nil {
    fmt.Println("Invalid:", err)
    return
  }
  fmt.Printf("Listening on :%d\\n", port)
}`,
      },
      rust: {
        label: "Rust",
        meta: "15 lines • Borrow checker • ~4.4 MB",
        code: `fn parse_port(raw: Option<&str>) -> Result<i64, std::num::ParseIntError> {
  let text = raw.unwrap_or("8080");
  text.trim().parse::<i64>()
}

fn main() {
  let port = match parse_port(Some("3000")) {
    Ok(p) => p,
    Err(err) => {
      println!("Invalid: {}", err);
      return;
    }
  };
  println!("Listening on :{}", port);
}`,
      },
      ts: {
        label: "TypeScript",
        meta: "14 lines • JS VM + GC • Exceptions",
        code: `function parsePort(raw: string | null): number {
  const text = (raw ?? "8080").trim();
  const port = Number.parseInt(text, 10);
  if (Number.isNaN(port)) {
    throw new Error(\`Invalid port: \${text}\`);
  }
  return port;
}

try {
  const port = parsePort("3000");
  console.log(\`Listening on :\${port}\`);
} catch (err) {
  console.log("Invalid:", err);
}`,
      },
    },
  },
  http: {
    title: "Built-in HTTP + JSON",
    subtitle: "Send a typed JSON POST request with zero third-party deps.",
    paceNote: "Built-in std.http + native TLS, ~305 KB binary",
    snippets: {
      pace: {
        label: "Pace",
        meta: "1 import • Native binary",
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
      },
      go: {
        label: "Go",
        meta: "Verbose net/http + encoding/json",
        code: `package main

func main() {
  payload, err := json.Marshal(map[string]bool{"ok": true})
  if err != nil {
    panic(err)
  }
  res, err := http.Post(
    "https://api.pacelang.dev/ping",
    "application/json",
    bytes.NewReader(payload),
  )
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  fmt.Println("Status:", res.StatusCode)
}`,
      },
      rust: {
        label: "Rust",
        meta: "Needs reqwest + serde_json + tokio",
        code: `// Requires external crates: reqwest, serde_json, tokio
use serde_json::json;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
  let client = reqwest::Client::new();
  let res = client
    .post("https://api.pacelang.dev/ping")
    .json(&json!({ "ok": true }))
    .send()
    .await?;
  println!("Status: {}", res.status());
  Ok(())
}`,
      },
      ts: {
        label: "TypeScript",
        meta: "Concise, but needs JS runtime & GC",
        code: `async function main() {
  const res = await fetch("https://api.pacelang.dev/ping", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ok: true }),
  });
  console.log(\`Status: \${res.status}\`);
}

main();`,
      },
    },
  },
};

export function LanguageComparison() {
  const [caseId, setCaseId] = useState<CaseId>("errors");
  const [otherLang, setOtherLang] = useState<Exclude<LangId, "pace">>("go");
  const active = COMPARE_CASES[caseId];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 p-1">
          {(["errors", "http"] as CaseId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setCaseId(id)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                caseId === id
                  ? "bg-background text-emerald-500 shadow-sm border border-emerald-500/30"
                  : "text-muted-foreground hover:text-foreground border border-transparent"
              }`}
            >
              {id === "errors" ? "Null & Error Handling" : "HTTP + JSON"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-mono text-muted-foreground mr-1">
            Compare with:
          </span>
          {(["go", "rust", "ts"] as Exclude<LangId, "pace">[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setOtherLang(lang)}
              className={`rounded-full border px-3 py-1 text-xs font-mono transition-all ${
                otherLang === lang
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-500 font-semibold"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {COMPARE_CASES[caseId].snippets[lang].label}
            </button>
          ))}
        </div>
      </div>

      <div
        key={`${caseId}-${otherLang}`}
        className="grid gap-6 lg:grid-cols-2 animate-pace-panel-in"
      >
        {/* Pace */}
        <div className="overflow-hidden rounded-2xl border border-emerald-500/40 bg-[#0d1117] shadow-xl flex flex-col">
          <div className="flex items-center justify-between border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs font-mono">
            <span className="font-bold text-emerald-400">Pace</span>
            <span className="text-emerald-300/80">
              {active.snippets.pace.meta}
            </span>
          </div>
          <PaceCode code={active.snippets.pace.code} />
        </div>

        {/* Comparison Language */}
        <div className="overflow-hidden rounded-2xl border border-border bg-[#0d1117] shadow-xl flex flex-col opacity-95">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-2.5 text-xs font-mono">
            <span className="font-semibold text-zinc-200">
              {active.snippets[otherLang].label}
            </span>
            <span className="text-zinc-400">
              {active.snippets[otherLang].meta}
            </span>
          </div>
          <PaceCode code={active.snippets[otherLang].code} />
        </div>
      </div>
    </div>
  );
}
