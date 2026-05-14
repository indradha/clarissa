"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "./Sidebar";
import Workspace from "./Workspace";
import Landing from "./Landing";
import Dialog from "./Dialog";
import BottomLauncher from "./BottomLauncher";
import type { NoteFile, NoteFolder, NoteTreeItem } from "@/lib/types";

interface DialogState {
  open: boolean;
  type: "note" | "folder";
  folderPath: string;
}

export default function ClarissaApp() {
  const [tree, setTree] = useState<NoteTreeItem[]>([]);
  const [activeNote, setActiveNote] = useState<NoteFile | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogState>({ open: false, type: "note", folderPath: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<NoteFile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchTree = useCallback(async () => {
    const res = await fetch("/api/notes");
    const data = await res.json();
    setTree(data);
  }, []);

  useEffect(() => { fetchTree(); }, [fetchTree]);

  // Keyboard shortcut Ctrl+N
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        setDialog({ open: true, type: "note", folderPath: "" });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Search debounce
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); setIsSearching(false); return; }
    if (searchTimer.current) clearTimeout(searchTimer.current);
    setIsSearching(true);
    searchTimer.current = setTimeout(async () => {
      const res = await fetch(`/api/notes?search=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data);
      setIsSearching(false);
    }, 300);
  }, [searchQuery]);

  const handleSelectNote = useCallback(async (note: NoteFile) => {
    const res = await fetch(`/api/notes/${encodeURIComponent(note.path)}`);
    const data = await res.json();
    setActiveNote(data);
    setSidebarOpen(false);
  }, []);

  const handleSave = useCallback(async (content: string) => {
    if (!activeNote) return;
    await fetch(`/api/notes/${encodeURIComponent(activeNote.path)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
  }, [activeNote]);

  const handleCreateConfirm = useCallback(async (name: string) => {
    const { type, folderPath } = dialog;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, folderPath, name }),
    });
    const data = await res.json();
    setDialog({ open: false, type: "note", folderPath: "" });
    await fetchTree();
    if (type === "note") {
      const noteRes = await fetch(`/api/notes/${encodeURIComponent(data.path)}`);
      const note = await noteRes.json();
      setActiveNote(note);
      setSidebarOpen(false);
    }
  }, [dialog, fetchTree]);

  const handleDeleteItem = useCallback(async (item: NoteTreeItem) => {
    const isNote = !("isFolder" in item);
    if (!confirm(`Delete "${item.name}"${!isNote ? " and all its contents" : ""}?`)) return;
    await fetch(`/api/notes/${encodeURIComponent(item.path)}`, { method: "DELETE" });
    if (isNote && activeNote?.id === item.id) setActiveNote(null);
    await fetchTree();
  }, [activeNote, fetchTree]);

  const handleRenameNote = useCallback(async (note: NoteFile, newName: string) => {
    const res = await fetch(`/api/notes/${encodeURIComponent(note.path)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newName }),
    });
    const updated = await res.json();
    await fetchTree();
    if (activeNote?.id === note.id) setActiveNote(updated);
  }, [activeNote, fetchTree]);

  const handleDeleteActive = useCallback(async () => {
    if (!activeNote) return;
    if (!confirm(`Delete "${activeNote.name}"?`)) return;
    await fetch(`/api/notes/${encodeURIComponent(activeNote.path)}`, { method: "DELETE" });
    setActiveNote(null);
    await fetchTree();
  }, [activeNote, fetchTree]);

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--background)]">
      <Sidebar
        tree={tree}
        activeNoteId={activeNote?.id ?? null}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectNote={handleSelectNote}
        onCreateNote={(fp) => setDialog({ open: true, type: "note", folderPath: fp })}
        onCreateFolder={(fp) => setDialog({ open: true, type: "folder", folderPath: fp })}
        onDeleteItem={handleDeleteItem}
        onRenameNote={handleRenameNote}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        isSearching={isSearching}
        onRefresh={fetchTree}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {activeNote ? (
          <Workspace
            note={activeNote}
            onSave={handleSave}
            onMenuToggle={() => setSidebarOpen(true)}
            onBack={() => setActiveNote(null)}
            onDelete={handleDeleteActive}
          />
        ) : (
          <Landing
            tree={tree}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchResults={searchResults}
            isSearching={isSearching}
            onSelectNote={handleSelectNote}
            onMenuToggle={() => setSidebarOpen(true)}
            onRefresh={fetchTree}
          />
        )}
      </div>

      {/* Bottom launcher — mobile only */}
      <div className="sm:hidden">
        <BottomLauncher
          onNewNote={() => setDialog({ open: true, type: "note", folderPath: "" })}
          onNewFolder={() => setDialog({ open: true, type: "folder", folderPath: "" })}
        />
      </div>

      {dialog.open && (
        <Dialog
          type={dialog.type}
          folderPath={dialog.folderPath}
          onConfirm={handleCreateConfirm}
          onClose={() => setDialog({ open: false, type: "note", folderPath: "" })}
        />
      )}
    </div>
  );
}
