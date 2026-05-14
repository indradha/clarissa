"use client";

import { useRef, useState, useEffect } from "react";
import {
  FileText, Folder, FolderOpen, ChevronRight, ChevronDown,
  Plus, FolderPlus, Search, Trash2, Edit3, X, PenLine, Sun, Moon, LogOut,
} from "lucide-react";
import type { NoteFile, NoteFolder, NoteTreeItem } from "@/lib/types";
import { usePullToRefresh } from "./usePullToRefresh";

interface SidebarProps {
  tree: NoteTreeItem[];
  activeNoteId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectNote: (note: NoteFile) => void;
  onCreateNote: (folderPath: string) => void;
  onCreateFolder: (folderPath: string) => void;
  onDeleteItem: (item: NoteTreeItem) => void;
  onRenameNote: (note: NoteFile, newName: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchResults: NoteFile[];
  isSearching: boolean;
  onRefresh?: () => Promise<void> | void;
}

function NoteItem({
  note, active, depth, onSelect, onDelete, onRename,
}: {
  note: NoteFile; active: boolean; depth: number;
  onSelect: () => void; onDelete: () => void; onRename: (n: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(note.name);

  const commit = () => {
    if (editValue.trim() && editValue.trim() !== note.name) onRename(editValue.trim());
    setEditing(false);
  };

  return (
    <div
      onClick={() => !editing && onSelect()}
      className={`group relative flex items-center gap-2.5 rounded-lg px-3 cursor-pointer select-none transition-all ${
        active
          ? "bg-linear-to-r from-amber-400 to-orange-500 text-white shadow-sm"
          : "text-[var(--muted)] hover:bg-[var(--dashboard-muted-bg)] hover:text-[var(--foreground)]"
      }`}
      style={{ paddingLeft: `${0.75 + depth * 1}rem`, paddingTop: 10, paddingBottom: 10, minHeight: 44 }}
    >
      <FileText size={14} className="shrink-0 opacity-70" />

      {editing ? (
        <input
          autoFocus
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") { setEditing(false); setEditValue(note.name); }
          }}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 bg-transparent outline-none text-sm border-b border-amber-300"
        />
      ) : (
        <span className="flex-1 truncate text-sm font-medium">{note.name}</span>
      )}

      {!editing && (
        <span className={`flex items-center gap-0.5 transition-opacity ${active ? "opacity-70" : "opacity-0 group-hover:opacity-100"}`}>
          <button
            onClick={(e) => { e.stopPropagation(); setEditing(true); setEditValue(note.name); }}
            className="p-1.5 rounded"
            style={{ minWidth: 28, minHeight: 28 }}
            title="Rename"
          ><Edit3 size={11} /></button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1.5 rounded hover:text-red-500 transition-colors"
            style={{ minWidth: 28, minHeight: 28 }}
            title="Delete"
          ><Trash2 size={11} /></button>
        </span>
      )}
    </div>
  );
}

function FolderItem({
  folder, depth, activeNoteId, onSelectNote,
  onCreateNote, onCreateFolder, onDeleteItem, onRenameNote,
}: {
  folder: NoteFolder; depth: number; activeNoteId: string | null;
  onSelectNote: (n: NoteFile) => void; onCreateNote: (p: string) => void;
  onCreateFolder: (p: string) => void; onDeleteItem: (i: NoteTreeItem) => void;
  onRenameNote: (n: NoteFile, name: string) => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div>
      <div
        onClick={() => setOpen(!open)}
        className="group flex items-center gap-2 rounded-lg px-2 cursor-pointer select-none transition hover:bg-[var(--dashboard-muted-bg)]"
        style={{ paddingLeft: `${0.5 + depth}rem`, minHeight: 44, paddingTop: 10, paddingBottom: 10 }}
      >
        <span className="text-[var(--muted)] w-3.5 shrink-0">
          {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </span>
        {open
          ? <FolderOpen size={14} className="shrink-0 text-amber-500" />
          : <Folder size={14} className="shrink-0 text-[var(--muted)]" />}
        <span className="flex-1 truncate text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          {folder.name}
        </span>
        <span className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onCreateNote(folder.path); }}
            title="New note"
            className="p-1.5 rounded text-[var(--muted)] hover:text-amber-500 transition-colors"
            style={{ minWidth: 28, minHeight: 28 }}
          ><Plus size={12} /></button>
          <button
            onClick={(e) => { e.stopPropagation(); onCreateFolder(folder.path); }}
            title="New folder"
            className="p-1.5 rounded text-[var(--muted)] hover:text-amber-500 transition-colors"
            style={{ minWidth: 28, minHeight: 28 }}
          ><FolderPlus size={12} /></button>
          <button
            onClick={(e) => { e.stopPropagation(); onDeleteItem(folder); }}
            title="Delete"
            className="p-1.5 rounded text-[var(--muted)] hover:text-red-500 transition-colors"
            style={{ minWidth: 28, minHeight: 28 }}
          ><Trash2 size={11} /></button>
        </span>
      </div>

      {open && (
        <div>
          {folder.children.map((child) =>
            "isFolder" in child ? (
              <FolderItem key={child.id} folder={child} depth={depth + 1} activeNoteId={activeNoteId}
                onSelectNote={onSelectNote} onCreateNote={onCreateNote} onCreateFolder={onCreateFolder}
                onDeleteItem={onDeleteItem} onRenameNote={onRenameNote} />
            ) : (
              <NoteItem key={child.id} note={child} active={activeNoteId === child.id} depth={depth + 1}
                onSelect={() => onSelectNote(child)} onDelete={() => onDeleteItem(child)}
                onRename={(name) => onRenameNote(child, name)} />
            )
          )}
          {folder.children.length === 0 && (
            <p className="text-xs text-[var(--muted)] italic py-1" style={{ paddingLeft: `${1.75 + depth}rem` }}>empty</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  tree, activeNoteId, isOpen, onClose,
  onSelectNote, onCreateNote, onCreateFolder, onDeleteItem, onRenameNote,
  searchQuery, onSearchChange, searchResults, isSearching, onRefresh,
}: SidebarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const indicatorRef = usePullToRefresh(onRefresh ?? (() => {}), scrollRef);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(localStorage.getItem("clarissa_theme") === "dark");
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("clarissa_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  }

  return (
    <>
      {/* Mobile backdrop — only when open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 sm:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel — pointer-events:none when hidden so it never blocks touches */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 flex flex-col
          w-72 border-r border-[var(--separator)] bg-[var(--surface)]
          transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
          sm:relative sm:translate-x-0 sm:w-64 sm:z-auto sm:pointer-events-auto
          ${isOpen ? "translate-x-0 pointer-events-auto" : "-translate-x-full pointer-events-none"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 border-b border-[var(--separator)]" style={{ minHeight: 56 }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
              <PenLine size={15} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--foreground)] leading-tight">Clarissa</p>
              <p className="text-[10px] text-[var(--muted)]">clarity in ideas</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onCreateNote("")}
              title="New note"
              style={{ minWidth: 36, minHeight: 36 }}
              className="rounded-lg border border-[var(--separator)] bg-[var(--surface)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--dashboard-muted-bg)] transition shadow-sm"
            ><Plus size={15} /></button>
            <button
              onClick={onClose}
              style={{ minWidth: 36, minHeight: 36 }}
              className="rounded-lg border border-[var(--separator)] bg-[var(--surface)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition shadow-sm sm:hidden"
            ><X size={15} /></button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2.5 border-b border-[var(--separator)]">
          <div className="flex items-center gap-2 rounded-lg border border-[var(--separator)] bg-[var(--field-background)] px-3 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400/20 transition" style={{ minHeight: 40 }}>
            <Search size={13} className="text-[var(--muted)] shrink-0" />
            <input
              type="text"
              placeholder="Search notes…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-[var(--field-foreground)] placeholder-[var(--muted)] py-2"
            />
            {searchQuery && (
              <button onClick={() => onSearchChange("")} className="text-[var(--muted)] p-1" style={{ minWidth: 24, minHeight: 24 }}>
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Tree */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 relative">
          {/* Pull-to-refresh indicator */}
          <div
            ref={indicatorRef}
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 z-10 flex items-center justify-center"
            style={{ opacity: 0, transform: 'translateY(-24px) scale(0.4)', transition: 'opacity 0.15s, transform 0.15s' }}
          >
            <style>{`@keyframes ptr-spin { to { transform: rotate(360deg); } }`}</style>
            <div className="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--separator)] shadow-md flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#f0a500" strokeWidth="2.5" strokeLinecap="round" className="w-3.5 h-3.5">
                <path d="M21 12a9 9 0 11-6.219-8.56"/>
              </svg>
            </div>
          </div>
          {searchQuery ? (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[var(--muted)] px-2 py-1.5">
                {isSearching ? "Searching…" : `${searchResults.length} result${searchResults.length !== 1 ? "s" : ""}`}
              </p>
              {searchResults.map((note) => (
                <NoteItem key={note.id} note={note} active={activeNoteId === note.id} depth={0}
                  onSelect={() => { onSelectNote(note); onClose(); }}
                  onDelete={() => onDeleteItem(note)}
                  onRename={(name) => onRenameNote(note, name)} />
              ))}
              {!isSearching && searchResults.length === 0 && (
                <p className="text-sm text-[var(--muted)] italic px-3 py-2">No notes found</p>
              )}
            </div>
          ) : (
            tree.map((item) =>
              "isFolder" in item ? (
                <FolderItem key={item.id} folder={item} depth={0} activeNoteId={activeNoteId}
                  onSelectNote={(note) => { onSelectNote(note); onClose(); }}
                  onCreateNote={onCreateNote} onCreateFolder={onCreateFolder}
                  onDeleteItem={onDeleteItem} onRenameNote={onRenameNote} />
              ) : (
                <NoteItem key={item.id} note={item} active={activeNoteId === item.id} depth={0}
                  onSelect={() => { onSelectNote(item); onClose(); }}
                  onDelete={() => onDeleteItem(item)}
                  onRename={(name) => onRenameNote(item, name)} />
              )
            )
          )}

          {!searchQuery && tree.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-xl bg-[var(--dashboard-muted-bg)] border border-[var(--separator)] flex items-center justify-center">
                <FileText size={20} className="text-[var(--muted)]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">No notes yet</p>
                <p className="text-xs text-[var(--muted)] mt-1">Tap + to create your first note</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer — theme toggle + logout */}
        <div className="px-3 py-2.5 border-t border-[var(--separator)] flex items-center gap-2">
          <button
            onClick={toggleTheme}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            style={{ minHeight: 36, flex: 1 }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--separator)] bg-[var(--surface)] px-2.5 text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--dashboard-muted-bg)] transition shadow-sm text-xs font-medium"
          >
            {isDark ? <Sun size={13} /> : <Moon size={13} />}
            {isDark ? "Light" : "Dark"}
          </button>
          <button
            onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/login"; }}
            title="Sign out"
            style={{ minWidth: 36, minHeight: 36 }}
            className="rounded-lg border border-[var(--separator)] bg-[var(--surface)] flex items-center justify-center text-[var(--muted)] hover:text-red-500 hover:border-red-400/40 transition shadow-sm"
          >
            <LogOut size={13} />
          </button>
        </div>
      </aside>
    </>
  );
}
