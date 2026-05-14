"use client";

import { useState, useEffect, useRef } from "react";
import { X, FileText, Folder } from "lucide-react";

interface DialogProps {
  type: "note" | "folder";
  folderPath: string;
  onConfirm: (name: string) => void;
  onClose: () => void;
}

export default function Dialog({ type, folderPath, onConfirm, onClose }: DialogProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) onConfirm(value.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="animate-slide-up sm:animate-fade-in w-full max-w-sm rounded-xl border border-[var(--separator)] bg-[var(--overlay)] shadow-[var(--dashboard-card-shadow)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 border-b border-[var(--separator)]" style={{ minHeight: 56 }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
              {type === "note" ? <FileText size={14} className="text-white" /> : <Folder size={14} className="text-white" />}
            </div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              New {type === "note" ? "Note" : "Folder"}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ minWidth: 36, minHeight: 36 }}
            className="rounded-lg border border-[var(--separator)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--dashboard-muted-bg)] transition"
          ><X size={13} /></button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
          {folderPath && (
            <div className="rounded-lg border border-[var(--separator)] bg-[var(--dashboard-muted-bg)] px-3 py-2 text-xs text-[var(--muted)] font-mono">
              📁 {folderPath}/
            </div>
          )}
          <div className="space-y-2">
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={type === "note" ? "Note title…" : "Folder name…"}
              onKeyDown={(e) => e.key === "Escape" && onClose()}
              className="w-full rounded-lg border border-[var(--separator)] bg-[var(--field-background)] px-3 py-3 text-sm text-[var(--field-foreground)] placeholder-[var(--muted)] outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition"
            />
            {type === "note" && (
              <button
                type="button"
                onClick={() => setValue(new Date().toISOString().slice(0, 10))}
                className="text-xs text-amber-500 hover:text-amber-600 font-medium transition"
              >
                Today ({new Date().toISOString().slice(0, 10)})
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              style={{ minHeight: 44 }}
              className="flex-1 rounded-lg border border-[var(--separator)] bg-[var(--surface)] text-sm font-medium text-[var(--muted)] hover:bg-[var(--dashboard-muted-bg)] hover:text-[var(--foreground)] transition"
            >Cancel</button>
            <button
              type="submit"
              disabled={!value.trim()}
              style={{ minHeight: 44 }}
              className="flex-1 rounded-lg bg-linear-to-r from-amber-400 to-orange-500 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >Create</button>
          </div>
        </form>
      </div>
    </div>
  );
}
