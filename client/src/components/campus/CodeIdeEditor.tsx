"use client";

import React, { useMemo, useRef } from "react";

interface CodeIdeEditorProps {
  value: string;
  onChange: (next: string) => void;
  onBlockClipboard: (e: React.ClipboardEvent | React.MouseEvent) => void;
}

const KEYWORDS = new Set([
  "public",
  "private",
  "protected",
  "class",
  "static",
  "void",
  "return",
  "if",
  "else",
  "for",
  "while",
  "break",
  "continue",
  "new",
  "import",
  "from",
  "def",
  "pass",
  "True",
  "False",
  "None",
  "function",
  "const",
  "let",
  "var",
  "true",
  "false",
  "null",
  "using",
  "namespace",
  "SELECT",
  "FROM",
  "WHERE",
  "GROUP",
  "BY",
  "ORDER",
  "AS",
  "JOIN",
  "ON",
]);

const TYPES = new Set([
  "int",
  "String",
  "boolean",
  "char",
  "double",
  "long",
  "float",
  "number",
  "string",
  "vector",
  "std",
  "Solution",
  "List",
  "Map",
  "Set",
]);

function highlightLine(line: string, lineIdx: number): React.ReactNode {
  const trimmed = line.trimStart();
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("--")
  ) {
    return (
      <span key={lineIdx} className="text-slate-500 italic">
        {line || " "}
      </span>
    );
  }

  const tokens = line.split(/(\s+|[(){}[\].,;:+\-*/=<>!]+|"[^"]*"|'[^']*')/g);
  return (
    <span key={lineIdx}>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (
          (tok.startsWith('"') && tok.endsWith('"')) ||
          (tok.startsWith("'") && tok.endsWith("'"))
        ) {
          return (
            <span key={i} className="text-emerald-400">
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={i} className="text-amber-400">
              {tok}
            </span>
          );
        }
        if (KEYWORDS.has(tok)) {
          return (
            <span key={i} className="font-semibold text-fuchsia-400">
              {tok}
            </span>
          );
        }
        if (TYPES.has(tok)) {
          return (
            <span key={i} className="text-sky-400">
              {tok}
            </span>
          );
        }
        if (/^[(){}[\].,;:+\-*/=<>!]+$/.test(tok)) {
          return (
            <span key={i} className="text-amber-300">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-100">
            {tok}
          </span>
        );
      })}
      {line.length === 0 ? " " : ""}
    </span>
  );
}

export function CodeIdeEditor({
  value,
  onChange,
  onBlockClipboard,
}: CodeIdeEditorProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const lines = useMemo(() => value.split("\n"), [value]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (preRef.current) {
      preRef.current.scrollTop = e.currentTarget.scrollTop;
      preRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  return (
    <div className="relative flex flex-1 overflow-hidden bg-[#1e1e1e] font-mono text-xs leading-6">
      {/* Line Numbers Gutter */}
      <div
        aria-hidden="true"
        className="w-11 shrink-0 select-none border-r border-zinc-800 bg-[#181818] py-3 pr-2.5 text-right text-zinc-500"
      >
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>

      {/* Syntax Highlighted Overlay + Transparent Textarea */}
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-3 font-mono text-xs leading-6"
        >
          {lines.map((line, idx) => (
            <div key={idx}>{highlightLine(line, idx)}</div>
          ))}
        </pre>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onCopy={onBlockClipboard}
          onPaste={onBlockClipboard}
          onCut={onBlockClipboard}
          onContextMenu={onBlockClipboard}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className="relative z-10 h-full min-h-[290px] w-full resize-none bg-transparent p-3 font-mono text-xs leading-6 text-transparent caret-white outline-none selection:bg-indigo-500/35"
        />
      </div>
    </div>
  );
}
