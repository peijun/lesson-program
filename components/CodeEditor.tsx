"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { javascript } from "@codemirror/lang-javascript";
import { EditorView } from "@codemirror/view";

// CodeMirror はブラウザ専用なので SSR を無効にして読み込む。
const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => <div className="editor-loading">エディタを準備中…</div>,
});

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function CodeEditor({ value, onChange }: CodeEditorProps) {
  const extensions = useMemo(
    () => [javascript(), EditorView.lineWrapping],
    [],
  );

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      height="100%"
      style={{ height: "100%", fontSize: "15px" }}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: true,
        autocompletion: false,
      }}
    />
  );
}
