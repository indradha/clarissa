"use client";

import { useRef, useEffect } from "react";
import { Search, X, FileText, PenLine, Clock } from "lucide-react";
import { usePullToRefresh } from "./usePullToRefresh";
import type { NoteFile, NoteTreeItem } from "@/lib/types";

function flattenNotes(tree: NoteTreeItem[]): NoteFile[] {
  const out: NoteFile[] = [];
  for (const item of tree) {
    if ("isFolder" in item) {
      out.push(...flattenNotes(item.children));
    } else {
      out.push(item);
    }
  }
  return out;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = (now.getTime() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

interface LandingProps {
  tree: NoteTreeItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchResults: NoteFile[];
  isSearching: boolean;
  onSelectNote: (note: NoteFile) => void;
  onMenuToggle: () => void;
  onRefresh: () => Promise<void> | void;
}

export default function Landing({
  tree, searchQuery, onSearchChange, searchResults, isSearching, onSelectNote, onMenuToggle, onRefresh,
}: LandingProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const indicatorRef = usePullToRefresh(onRefresh, scrollRef);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const allNotes = flattenNotes(tree);
  const recentNotes = [...allNotes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  const showResults = searchQuery.trim().length > 0;

  return (
    <div ref={scrollRef} className="flex-1 flex flex-col h-full overflow-y-auto bg-[var(--background)] relative">
      {/* Pull-to-refresh indicator */}
      <div
        ref={indicatorRef}
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-2 z-10 flex items-center justify-center"
        style={{ opacity: 0, transform: "translateY(-24px) scale(0.4)", transition: "opacity 0.15s, transform 0.15s" }}
      >
        <style>{`@keyframes ptr-spin { to { transform: rotate(360deg); } }`}</style>
        <div className="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--separator)] shadow-md flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="#f0a500" strokeWidth="2.5" strokeLinecap="round" className="w-3.5 h-3.5">
            <path d="M21 12a9 9 0 11-6.219-8.56"/>
          </svg>
        </div>
      </div>

      <div className="flex flex-col items-center w-full max-w-lg mx-auto px-5 pt-16 pb-28 sm:pb-10 gap-8">

        {/* Brand */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
            <PenLine size={28} className="text-white" />
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-[var(--foreground)] leading-tight">Clarissa</p>
            <p className="text-sm text-[var(--muted)] mt-0.5">clarity in ideas</p>
          </div>
        </div>

        {/* Search */}
        <div className="w-full">
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--field-background)] px-4 shadow-sm focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400/20 transition" style={{ minHeight: 52 }}>
            <Search size={16} className="text-[var(--muted)] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search notes…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-[var(--field-foreground)] placeholder:text-[var(--muted)]"
            />
            {searchQuery && (
              <button onClick={() => onSearchChange("")} className="text-[var(--muted)] p-1 hover:text-[var(--foreground)] transition" style={{ minWidth: 28, minHeight: 28 }}>
                <X size={14} />
              </button>
            )}
          </div>

          {/* Search results */}
          {showResults && (
            <div className="mt-2 rounded-xl border border-[var(--separator)] bg-[var(--surface)] overflow-hidden shadow-sm">
              {isSearching ? (
                <p className="text-sm text-[var(--muted)] px-4 py-3 italic">Searching…</p>
              ) : searchResults.length === 0 ? (
                <p className="text-sm text-[var(--muted)] px-4 py-3 italic">No notes found</p>
              ) : (
                searchResults.map((note, i) => (
                  <button
                    key={note.id}
                    onClick={() => { onSearchChange(""); onSelectNote(note); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--dashboard-muted-bg)] transition ${i > 0 ? "border-t border-[var(--separator)]" : ""}`}
                  >
                    <FileText size={14} className="text-[var(--muted)] shrink-0" />
                    <span className="flex-1 text-sm font-medium text-[var(--foreground)] truncate">{note.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Recent notes */}
        {!showResults && recentNotes.length > 0 && (
          <div className="w-full">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={12} className="text-[var(--muted)]" />
              <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">Recent</p>
            </div>
            <div className="flex flex-col gap-2">
              {recentNotes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => onSelectNote(note)}
                  className="w-full flex items-center gap-3 rounded-xl border border-[var(--separator)] bg-[var(--surface)] px-4 py-3.5 text-left hover:bg-[var(--dashboard-muted-bg)] hover:border-amber-400/30 transition shadow-sm group"
                  style={{ minHeight: 56 }}
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--dashboard-muted-bg)] border border-[var(--separator)] flex items-center justify-center shrink-0 group-hover:border-amber-400/40 transition">
                    <FileText size={14} className="text-[var(--muted)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">{note.name}</p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">{formatDate(note.updatedAt)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mobile — open sidebar */}
        {!showResults && (
          <button
            onClick={onMenuToggle}
            className="sm:hidden mt-2 px-6 py-3 rounded-xl bg-[var(--surface)] border border-[var(--separator)] text-sm font-semibold text-[var(--foreground)] shadow-sm hover:bg-[var(--dashboard-muted-bg)] transition"
            style={{ minHeight: 48 }}
          >
            Browse all notes
          </button>
        )}
      </div>
    </div>
  );
}
