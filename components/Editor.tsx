"use client";

import { useEffect, useRef, useCallback } from "react";
import { EditorView, keymap, placeholder } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const warmInkTheme = EditorView.theme({
  "&": {
    height: "100%",
    background: "transparent",
    color: "var(--foreground)",
  },
  ".cm-content": {
    caretColor: "#d4a853",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "14px",
    lineHeight: "1.75",
    padding: "0",
  },
  ".cm-scroller": {
    overflow: "auto",
    padding: "2.5rem",
  },
  ".cm-focused": { outline: "none" },
  ".cm-cursor": { borderLeftColor: "#d4a853", borderLeftWidth: "2px" },
  ".cm-selectionBackground": { background: "rgba(212,168,83,0.18)" },
  ".cm-focused .cm-selectionBackground": { background: "rgba(212,168,83,0.22)" },
  ".cm-activeLine": { background: "rgba(212,168,83,0.025)" },
  ".cm-gutters": { display: "none" },
  ".cm-placeholder": { color: "#4a4540", fontStyle: "italic" },
});

const warmInkHighlight = HighlightStyle.define([
  { tag: t.heading1, color: "#e8c06a", fontWeight: "700", fontSize: "1.5em" },
  { tag: t.heading2, color: "#e0b85a", fontWeight: "600", fontSize: "1.25em" },
  { tag: t.heading3, color: "#d4a853", fontWeight: "600", fontSize: "1.1em" },
  { tag: [t.heading4, t.heading5, t.heading6], color: "#c49843", fontWeight: "600" },
  { tag: t.strong, color: "#f0e8d8", fontWeight: "700" },
  { tag: t.emphasis, color: "#d4c9b8", fontStyle: "italic" },
  { tag: t.strikethrough, color: "#5c554e", textDecoration: "line-through" },
  { tag: t.link, color: "#d4a853" },
  { tag: t.url, color: "#7ec8c8" },
  { tag: t.monospace, color: "#e8c06a", background: "rgba(212,168,83,0.08)" },
  { tag: t.quote, color: "#8c8278", fontStyle: "italic" },
  { tag: t.keyword, color: "#d4a853" },
  { tag: t.string, color: "#98c98a" },
  { tag: t.number, color: "#e8a87c" },
  { tag: t.comment, color: "#5c554e", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.name)], color: "#7ec8c8" },
  { tag: t.content, color: "var(--foreground)" },
  { tag: t.meta, color: "#5c554e" },
  { tag: t.processingInstruction, color: "#5c554e" },
]);

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function Editor({ value, onChange }: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current) return;

    const startState = EditorState.create({
      doc: value,
      extensions: [
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        warmInkTheme,
        syntaxHighlighting(warmInkHighlight),
        placeholder("Begin writing…"),
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state: startState, parent: containerRef.current });
    viewRef.current = view;
    view.focus();

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (e.g. switching notes)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-auto"
      style={{ background: "transparent" }}
    />
  );
}
