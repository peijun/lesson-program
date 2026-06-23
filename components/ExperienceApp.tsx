"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { steps } from "@/lib/steps";
import { runCode, type RunResult } from "@/lib/runner";
import { CodeEditor } from "./CodeEditor";
import { OutputConsole, type RunStatus } from "./OutputConsole";
import { SandboxRunner } from "./SandboxRunner";

const STORAGE_KEY = "coding-trial-progress";

interface SavedProgress {
  index: number;
  codeByStep: Record<number, string>;
  passedByStep: Record<number, boolean>;
}

function buildInitialCode(): Record<number, string> {
  const map: Record<number, string> = {};
  for (const step of steps) {
    map[step.id] = step.starterCode;
  }
  return map;
}

export function ExperienceApp() {
  const [index, setIndex] = useState(0);
  const [codeByStep, setCodeByStep] = useState<Record<number, string>>(
    buildInitialCode,
  );
  const [passedByStep, setPassedByStep] = useState<Record<number, boolean>>({});

  // 現在ステップの実行状態
  const [status, setStatus] = useState<RunStatus>("idle");
  const [result, setResult] = useState<RunResult | null>(null);
  const [domRunKey, setDomRunKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const step = steps[index];
  const total = steps.length;
  const isLast = index === total - 1;
  const isPassed = Boolean(passedByStep[step.id]);
  const passedCount = useMemo(
    () => steps.filter((s) => passedByStep[s.id]).length,
    [passedByStep],
  );
  const allDone = passedCount === total;

  // 進捗の読み込み（クライアントのみ）
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SavedProgress;
        if (typeof saved.index === "number") {
          setIndex(Math.min(Math.max(saved.index, 0), steps.length - 1));
        }
        if (saved.codeByStep) {
          setCodeByStep((prev) => ({ ...prev, ...saved.codeByStep }));
        }
        if (saved.passedByStep) {
          setPassedByStep(saved.passedByStep);
        }
      }
    } catch {
      // 壊れた保存データは無視する
    }
    setLoaded(true);
  }, []);

  // 進捗の保存
  useEffect(() => {
    if (!loaded) return;
    const data: SavedProgress = { index, codeByStep, passedByStep };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // 保存できなくても体験は続けられる
    }
  }, [loaded, index, codeByStep, passedByStep]);

  // ステップ移動時に実行結果をリセット
  useEffect(() => {
    setStatus("idle");
    setResult(null);
    setDomRunKey(0);
    setShowHint(false);
  }, [index]);

  const handleChangeCode = useCallback(
    (value: string) => {
      setCodeByStep((prev) => ({ ...prev, [step.id]: value }));
    },
    [step.id],
  );

  const markPassed = useCallback(() => {
    setPassedByStep((prev) =>
      prev[step.id] ? prev : { ...prev, [step.id]: true },
    );
  }, [step.id]);

  const handleRun = useCallback(async () => {
    const code = codeByStep[step.id] ?? "";

    if (step.mode === "dom") {
      setDomRunKey((key) => key + 1);
      setStatus("done");
      if (step.validate({ lines: [], error: null, timedOut: false }, code)) {
        markPassed();
      }
      return;
    }

    setStatus("running");
    const runResult = await runCode(code);
    setResult(runResult);
    setStatus("done");
    if (step.validate(runResult, code)) {
      markPassed();
    }
  }, [codeByStep, step, markPassed]);

  const handleResetCode = useCallback(() => {
    setCodeByStep((prev) => ({ ...prev, [step.id]: step.starterCode }));
  }, [step.id, step.starterCode]);

  const goPrev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const goNext = useCallback(
    () => setIndex((i) => Math.min(steps.length - 1, i + 1)),
    [],
  );

  const introParagraphs = step.intro.split("\n\n");

  return (
    <div className="page">
      <header className="app-header">
        <div className="brand">🔮 はじめてのプログラミング体験</div>
        <div className="header-sub">
          JavaScript で「ミニ占いアプリ」を作ろう（約30分・登録不要）
        </div>
      </header>

      <div className="progress">
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(passedCount / total) * 100}%` }}
          />
        </div>
        <div className="progress-label">
          ステップ {index + 1} / {total}・{passedCount} 個クリア
        </div>
      </div>

      <main className="layout">
        <section className="left">
          <div className="step-head">
            <span className="step-badge">STEP {step.id}</span>
            <h1 className="step-title">{step.title}</h1>
          </div>

          <div className="intro">
            {introParagraphs.map((para, i) => (
              <p key={i}>
                {para.split("\n").map((textLine, j, arr) => (
                  <span key={j}>
                    {textLine}
                    {j < arr.length - 1 ? <br /> : null}
                  </span>
                ))}
              </p>
            ))}
          </div>

          <div className="task">
            <strong>やってみよう</strong>
            <p>{step.task}</p>
          </div>

          <button
            type="button"
            className="hint-toggle"
            onClick={() => setShowHint((v) => !v)}
          >
            {showHint ? "ヒントを隠す" : "💡 ヒントを見る"}
          </button>
          {showHint && <div className="hint">{step.hint}</div>}

          {isLast && isPassed && (
            <div className="completion">
              <strong>🎉 完成おめでとう！</strong>
              <p>
                あなたは変数・計算・配列・ランダム・条件分岐を使って、
                動くアプリを作りました。これがプログラミングの第一歩です！
              </p>
            </div>
          )}
        </section>

        <section className="right">
          <div className="editor-card">
            <div className="editor-head">
              <span>コード（JavaScript）</span>
              <button
                type="button"
                className="link-btn"
                onClick={handleResetCode}
              >
                最初のコードに戻す
              </button>
            </div>
            <div className="editor-body">
              <CodeEditor
                value={codeByStep[step.id] ?? ""}
                onChange={handleChangeCode}
              />
            </div>
            <div className="toolbar">
              <button
                type="button"
                className="run-btn"
                onClick={handleRun}
                disabled={status === "running"}
              >
                ▶ 実行する
              </button>
              {isPassed && <span className="passed-badge">✓ できた！</span>}
            </div>
          </div>

          <div className="output-card">
            <div className="output-head">結果</div>
            {step.mode === "dom" ? (
              <SandboxRunner
                code={codeByStep[step.id] ?? ""}
                runKey={domRunKey}
              />
            ) : (
              <OutputConsole status={status} result={result} />
            )}
          </div>
        </section>
      </main>

      <footer className="nav">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={goPrev}
          disabled={index === 0}
        >
          ← もどる
        </button>

        <div className="nav-mid">
          {!isPassed && !isLast && (
            <button type="button" className="skip-link" onClick={goNext}>
              うまくいかない時はスキップ →
            </button>
          )}
          {allDone && <span className="nav-done">ぜんぶクリア！</span>}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={goNext}
          disabled={isLast || !isPassed}
        >
          つぎへ →
        </button>
      </footer>
    </div>
  );
}
