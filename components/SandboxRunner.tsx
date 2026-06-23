"use client";

import { useMemo } from "react";
import { buildSandboxDoc } from "@/lib/runner";

interface SandboxRunnerProps {
  /** 実行するユーザーコード。 */
  code: string;
  /** 0 のときは未実行。実行のたびに増やすと iframe を作り直して再描画する。 */
  runKey: number;
}

/**
 * DOM 操作ステップ用の出力エリア。
 * sandbox="allow-scripts"（same-origin なし）の iframe にユーザーコードを
 * 流し込み、親ページから隔離した状態でアプリを動かす。
 */
export function SandboxRunner({ code, runKey }: SandboxRunnerProps) {
  const srcDoc = useMemo(() => buildSandboxDoc(code), [code]);

  if (runKey === 0) {
    return (
      <div className="console console-empty">
        <span className="console-placeholder">
          ▶ 「実行する」を押すと、ここにアプリが表示されます
        </span>
      </div>
    );
  }

  return (
    <iframe
      // runKey を key にすることで、実行のたびに iframe を作り直す
      key={runKey}
      className="sandbox-frame"
      title="あなたの占いアプリ"
      sandbox="allow-scripts"
      srcDoc={srcDoc}
    />
  );
}
