// ブラウザ内でユーザーの JavaScript を安全に実行するためのヘルパー。
//
// 方針:
// - console 出力中心のステップ → Web Worker で実行する。
//   Worker は別スレッドなので、無限ループでも UI を固めず、
//   worker.terminate() で確実に止められる（タイムアウト対策）。
// - 最終ステップの「画面に表示する」DOM 操作 → サンドボックス iframe で実行する
//   （buildSandboxDoc を参照）。

export type LogLevel = "log" | "error" | "warn" | "info";

export interface ConsoleLine {
  level: LogLevel;
  text: string;
}

export interface RunResult {
  lines: ConsoleLine[];
  error: string | null;
  timedOut: boolean;
}

const DEFAULT_TIMEOUT_MS = 2000;

// Worker 内で動くブートストラップ。console をフックして
// 出力を postMessage で親へ送り、ユーザーコードを実行する。
const WORKER_SOURCE = `
function formatValue(value, seen) {
  seen = seen || new Set();
  if (typeof value === "string") return value;
  if (typeof value === "function") return "[関数]";
  if (typeof value === "undefined") return "undefined";
  if (value === null) return "null";
  if (typeof value !== "object") return String(value);
  if (seen.has(value)) return "[循環参照]";
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      return "[" + value.map(function (v) { return formatValue(v, seen); }).join(", ") + "]";
    }
    var parts = Object.keys(value).map(function (k) {
      return k + ": " + formatValue(value[k], seen);
    });
    return "{ " + parts.join(", ") + " }";
  } catch (e) {
    return String(value);
  }
}

function send(level, args) {
  var text = Array.prototype.map.call(args, function (a) {
    return formatValue(a);
  }).join(" ");
  self.postMessage({ kind: "log", level: level, text: text });
}

self.console = {
  log: function () { send("log", arguments); },
  info: function () { send("info", arguments); },
  warn: function () { send("warn", arguments); },
  error: function () { send("error", arguments); },
};

self.onmessage = function (event) {
  var code = event.data && event.data.code;
  try {
    var fn = new Function(code);
    fn();
  } catch (err) {
    var message = err && err.message ? err.message : String(err);
    self.postMessage({ kind: "error", text: message });
  }
  self.postMessage({ kind: "done" });
};
`;

interface WorkerMessage {
  kind: "log" | "error" | "done";
  level?: LogLevel;
  text?: string;
}

/**
 * ユーザーコードを Web Worker で実行し、console 出力とエラーを集める。
 * timeoutMs を超えたら無限ループとみなして Worker を終了させる。
 */
export function runCode(
  code: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<RunResult> {
  return new Promise((resolve) => {
    const lines: ConsoleLine[] = [];
    let settled = false;

    const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const finish = (error: string | null, timedOut: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve({ lines, error, timedOut });
    };

    const timer = setTimeout(() => {
      finish(
        "実行に時間がかかりすぎました。無限ループ（永遠に終わらない繰り返し）になっていないか確認してみましょう。",
        true,
      );
    }, timeoutMs);

    let firstError: string | null = null;

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const msg = event.data;
      if (msg.kind === "log") {
        lines.push({ level: msg.level ?? "log", text: msg.text ?? "" });
        if (msg.level === "error" && firstError === null) {
          firstError = msg.text ?? null;
        }
      } else if (msg.kind === "error") {
        firstError = msg.text ?? "エラーが発生しました";
      } else if (msg.kind === "done") {
        finish(firstError, false);
      }
    };

    worker.onerror = (event) => {
      finish(event.message || "コードを実行できませんでした", false);
    };

    worker.postMessage({ code });
  });
}

/**
 * DOM 操作ステップ用。サンドボックス iframe の srcdoc に入れる HTML を組み立てる。
 * #app コンテナと、ユーザーコードを実行する script を含む。
 */
export function buildSandboxDoc(code: string): string {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<style>
  body {
    font-family: system-ui, "Hiragino Sans", "Noto Sans JP", sans-serif;
    margin: 0;
    padding: 16px;
    color: #1f2937;
    background: #ffffff;
    line-height: 1.7;
  }
  input, button {
    font-size: 16px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
  }
  button {
    background: #6c5ce7;
    color: #fff;
    border: none;
    cursor: pointer;
    margin-left: 6px;
  }
  #error {
    color: #e0455e;
    white-space: pre-wrap;
    font-family: ui-monospace, monospace;
    font-size: 13px;
  }
</style>
</head>
<body>
<div id="app"></div>
<div id="error"></div>
<script>
try {
${code}
} catch (err) {
  document.getElementById("error").textContent =
    "エラー: " + (err && err.message ? err.message : String(err));
}
</script>
</body>
</html>`;
}
