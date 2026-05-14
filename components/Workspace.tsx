"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import Toolbar from "./Toolbar";
import type { NoteFile, ViewMode } from "@/lib/types";
import { PenLine } from "lucide-react";

const Editor = dynamic(() => import("./Editor"), { ssr: false });
const InlineEditor = dynamic(() => import("./InlineEditor"), { ssr: false });

interface WorkspaceProps {
  note: NoteFile | null;
  onSave: (content: string) => Promise<void>;
  onMenuToggle: () => void;
  onBack: () => void;
  onDelete: () => void;
}

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function stripFrontmatter(content: string) {
  if (content.startsWith("---")) {
    const end = content.indexOf("---", 3);
    if (end !== -1) return content.slice(end + 3).trimStart();
  }
  return content;
}

function buildRaw(content: string, frontmatter: Record<string, unknown>) {
  const lines = ["---"];
  for (const [k, v] of Object.entries(frontmatter)) {
    lines.push(Array.isArray(v) ? `${k}: [${v.join(", ")}]` : `${k}: ${v}`);
  }
  lines.push("---", "", content);
  return lines.join("\n");
}

export default function Workspace({ note, onSave, onMenuToggle, onBack, onDelete }: WorkspaceProps) {
  const [content, setContent] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("preview");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastNoteId = useRef<string | null>(null);

  useEffect(() => {
    if (!note) return;
    if (note.id === lastNoteId.current) return;
    lastNoteId.current = note.id;
    const raw = note.frontmatter && Object.keys(note.frontmatter).length > 0
      ? buildRaw(note.content, note.frontmatter)
      : note.content;
    setContent(raw);
    setLastSaved(null);
  }, [note]);

  const contentRef = useRef(content);
  contentRef.current = content;

  const handleChange = useCallback((newContent: string) => {
    setContent(newContent);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setIsSaving(true);
      await onSave(newContent);
      setIsSaving(false);
      setLastSaved(new Date());
    }, 1000);
  }, [onSave]);

  const handleInlineChange = useCallback((newBody: string) => {
    const raw = contentRef.current;
    if (raw.startsWith("---")) {
      const end = raw.indexOf("---", 3);
      if (end !== -1) {
        handleChange(`${raw.slice(0, end + 3)}\n\n${newBody}`);
        return;
      }
    }
    handleChange(newBody);
  }, [handleChange]);

  const previewContent = stripFrontmatter(content);
  const tags = Array.isArray(note?.frontmatter?.tags) ? (note!.frontmatter.tags as string[]) : [];

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4 animate-fade-in text-center px-8">
          <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
            <PenLine size={28} className="text-white" />
          </div>
          <div>
            <p className="text-base font-semibold text-[var(--foreground)]">Nothing open yet</p>
            <p className="text-sm text-[var(--muted)] mt-1">Select a note or create a new one</p>
          </div>
          <button
            onClick={onMenuToggle}
            style={{ minHeight: 44 }}
            className="mt-1 px-5 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 text-white text-sm font-semibold shadow-sm sm:hidden"
          >
            Open notes
          </button>
          <p className="text-xs text-[var(--muted)] hidden sm:block">
            Press{" "}
            <kbd className="rounded border border-[var(--separator)] bg-[var(--surface)] px-1.5 py-0.5 text-xs font-mono text-[var(--foreground)]">Ctrl+N</kbd>
            {" "}to create a note
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--background)]">
      <Toolbar
        noteName={note.name}
        notePath={note.path}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isSaving={isSaving}
        lastSaved={lastSaved}
        wordCount={wordCount(previewContent)}
        tags={tags}
        onMenuToggle={onMenuToggle}
        onBack={onBack}
        showBack={true}
        onDelete={onDelete}
      />

      <div className="flex-1 overflow-hidden flex">
        {viewMode === "edit" && (
          <div className="h-full overflow-hidden flex-1">
            <Editor value={content} onChange={handleChange} />
          </div>
        )}
        {viewMode === "preview" && (
          <div className="flex-1 h-full overflow-hidden">
            <InlineEditor value={previewContent} onChange={handleInlineChange} />
          </div>
        )}
      </div>
    </div>
  );
}
