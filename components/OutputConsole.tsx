"use client";

import type { RunResult } from "@/lib/runner";

export type RunStatus = "idle" | "running" | "done";

interface OutputConsoleProps {
  status: RunStatus;
  result: RunResult | null;
}

export function OutputConsole({ status, result }: OutputConsoleProps) {
  if (status === "idle") {
    return (
      <div className="console console-empty">
        <span className="console-placeholder">
          ▶ 「実行する」を押すと、ここに結果が出ます
        </span>
      </div>
    );
  }

  if (status === "running") {
    return (
      <div className="console console-empty">
        <span className="console-placeholder">実行中…</span>
      </div>
    );
  }

  const lines = result?.lines ?? [];
  const isEmptyOutput = lines.length === 0;

  return (
    <div className="console">
      {lines.map((line, index) => (
        <div key={index} className={`console-line console-${line.level}`}>
          {line.text === "" ? " " : line.text}
        </div>
      ))}

      {isEmptyOutput && !result?.error && (
        <div className="console-line console-muted">
          （出力はありませんでした。console.log で表示してみましょう）
        </div>
      )}

      {result?.error && (
        <div className={`error-box ${result.timedOut ? "error-timeout" : ""}`}>
          <strong>{result.timedOut ? "⏱ 時間切れ" : "⚠ エラー"}</strong>
          <span>{result.error}</span>
        </div>
      )}
    </div>
  );
}
