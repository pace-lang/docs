import type { ReactNode } from "react";

const KEYWORDS = new Set([
  "fn",
  "let",
  "var",
  "const",
  "return",
  "if",
  "else",
  "for",
  "in",
  "while",
  "match",
  "struct",
  "class",
  "actor",
  "trait",
  "enum",
  "with",
  "extension",
  "on",
  "async",
  "await",
  "import",
  "export",
  "show",
  "hide",
  "as",
  "catch",
  "defer",
  "weak",
  "private",
  "static",
  "extern",
  "unsafe",
  "init",
  "deinit",
  "self",
  "true",
  "false",
  "null",
  "ok",
  "error",
  // Comparison snippet keywords (Go / Rust / TS)
  "func",
  "type",
  "pub",
  "impl",
  "use",
  "mod",
  "function",
  "interface",
  "try",
  "throw",
  "new",
  "from",
  "package",
  "nil",
  "err",
  "Ok",
  "Err",
  "Some",
  "None",
  "mut",
]);

const TYPES = new Set([
  "int",
  "float",
  "bool",
  "string",
  "Unit",
  "Any",
  "Never",
  "Result",
  "Option",
  "Future",
  "List",
  "Map",
  "Set",
  "Bytes",
  "StringBuilder",
  "Ptr",
  "c_int",
  "c_uint",
  "c_size",
  "Response",
  "Request",
  "HttpServer",
  "User",
  "Node",
  "Counter",
  "Task",
  "String",
  "Vec",
  "Error",
  "Promise",
]);

function highlightLine(line: string, lineIdx: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;

  // Full comment line shortcut
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("#")) {
    return [
      <span key={`${lineIdx}-c`} className="text-zinc-500 italic">
        {line}
      </span>,
    ];
  }

  while (i < line.length) {
    // Inline comment
    if (line[i] === "/" && line[i + 1] === "/") {
      nodes.push(
        <span key={`${lineIdx}-${i}`} className="text-zinc-500 italic">
          {line.slice(i)}
        </span>,
      );
      break;
    }

    // Annotation (@link, @header, @repr, @derive)
    if (line[i] === "@") {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) end++;
      nodes.push(
        <span key={`${lineIdx}-${i}`} className="text-amber-300">
          {line.slice(i, end)}
        </span>,
      );
      i = end;
      continue;
    }

    // String literal (with ${...} interpolation highlight)
    if (line[i] === '"' || line[i] === "`") {
      const quote = line[i];
      let end = i + 1;
      while (end < line.length && line[end] !== quote) {
        if (line[end] === "\\") end++;
        end++;
      }
      if (end < line.length) end++;
      const str = line.slice(i, end);
      const parts = str.split(/(\$\{[^}]*\})/g);
      nodes.push(
        <span key={`${lineIdx}-${i}`} className="text-[#a5d6ff]">
          {parts.map((part, pi) =>
            part.startsWith("${") && part.endsWith("}") ? (
              <span key={pi} className="text-amber-200">
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </span>,
      );
      i = end;
      continue;
    }

    // Number literal
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let end = i;
      while (end < line.length && /[0-9._]/.test(line[end])) end++;
      nodes.push(
        <span key={`${lineIdx}-${i}`} className="text-[#79c0ff]">
          {line.slice(i, end)}
        </span>,
      );
      i = end;
      continue;
    }

    // Identifier / keyword / type / function call
    if (/[A-Za-z_]/.test(line[i])) {
      let end = i;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) end++;
      const word = line.slice(i, end);
      const next = line[end];

      if (KEYWORDS.has(word)) {
        nodes.push(
          <span
            key={`${lineIdx}-${i}`}
            className="text-[#ff7b72] font-medium"
          >
            {word}
          </span>,
        );
      } else if (TYPES.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) {
        nodes.push(
          <span key={`${lineIdx}-${i}`} className="text-[#79c0ff]">
            {word}
          </span>,
        );
      } else if (next === "(") {
        nodes.push(
          <span key={`${lineIdx}-${i}`} className="text-[#d2a8ff]">
            {word}
          </span>,
        );
      } else {
        nodes.push(
          <span key={`${lineIdx}-${i}`} className="text-[#e6edf3]">
            {word}
          </span>,
        );
      }
      i = end;
      continue;
    }

    // Punctuation / operators / whitespace
    nodes.push(
      <span key={`${lineIdx}-${i}`} className="text-zinc-300">
        {line[i]}
      </span>,
    );
    i++;
  }

  return nodes;
}

export function PaceCode({
  code,
  lineNumbers = true,
  highlightErrorLine,
}: {
  code: string;
  lineNumbers?: boolean;
  highlightErrorLine?: number;
}) {
  const lines = code.split("\n");
  return (
    <pre className="flex-1 overflow-x-auto py-4 font-mono text-[0.83rem] leading-[1.75]">
      <code className="block min-w-max">
        {lines.map((line, idx) => {
          const lineNo = idx + 1;
          const isError = highlightErrorLine === lineNo;
          return (
            <div
              key={idx}
              className={`px-4 flex ${
                isError
                  ? "bg-rose-500/12 border-l-2 border-rose-500 pl-[14px]"
                  : "border-l-2 border-transparent pl-[14px]"
              }`}
            >
              {lineNumbers && (
                <span
                  className={`select-none w-7 pr-3 text-right shrink-0 text-[0.75rem] ${
                    isError ? "text-rose-400 font-semibold" : "text-zinc-600"
                  }`}
                >
                  {lineNo}
                </span>
              )}
              <span className="whitespace-pre">
                {highlightLine(line, idx)}
                {line === "" ? " " : null}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
}
