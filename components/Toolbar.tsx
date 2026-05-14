"use client";

import { Eye, Edit3, Menu, ArrowLeft, Save, Trash2, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ViewMode } from "@/lib/types";
import { pathToSlug } from "@/lib/slug";

interface ToolbarProps {
  noteName: string;
  notePath: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  isSaving: boolean;
  lastSaved: Date | null;
  wordCount: number;
  tags: string[];
  onMenuToggle: () => void;
  onBack?: () => void;
  showBack?: boolean;
  onDelete?: () => void;
}

function ViewBtn({
  mode, current, onClick, icon: Icon, label,
}: {
  mode: ViewMode; current: ViewMode; onClick: () => void;
  icon: React.ComponentType<{ size?: number; className?: string }>; label: string;
}) {
  const active = mode === current;
  return (
    <button
      onClick={onClick}
      title={label}
      style={{ minHeight: 36, minWidth: 36 }}
      className={`flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium transition-all ${
        active
          ? "bg-linear-to-r from-amber-400 to-orange-500 text-white shadow-sm"
          : "text-[var(--muted)] hover:bg-[var(--dashboard-muted-bg)] hover:text-[var(--foreground)]"
      }`}
    >
      <Icon size={13} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function IconBtn({
  onClick, title, children, danger,
}: {
  onClick?: () => void; title?: string; children: React.ReactNode; danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{ minWidth: 40, minHeight: 40 }}
      className={`rounded-lg border border-[var(--separator)] bg-[var(--surface)] flex items-center justify-center transition shadow-sm ${
        danger
          ? "text-[var(--muted)] hover:text-red-500 hover:border-red-400/40"
          : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--dashboard-muted-bg)]"
      }`}
    >
      {children}
    </button>
  );
}

export default function Toolbar({
  noteName, notePath, viewMode, onViewModeChange,
  isSaving, lastSaved, wordCount, tags,
  onMenuToggle, onBack, showBack, onDelete,
}: ToolbarProps) {
  const router = useRouter();

  const savedLabel = isSaving ? "saving…"
    : lastSaved ? `saved ${formatRelative(lastSaved)}` : null;

  function handleViewPublished() {
    router.push(`/note/${pathToSlug(notePath)}`);
  }

  return (
    <div
      className="flex items-center gap-2 px-3 sm:px-4 border-b border-[var(--separator)] bg-[var(--surface)]"
      style={{ height: 56, flexShrink: 0 }}
    >
      {/* Left — back/menu + note name */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {showBack ? (
          <IconBtn onClick={onBack} title="Back">
            <ArrowLeft size={16} />
          </IconBtn>
        ) : (
          <IconBtn onClick={onMenuToggle} title="Open sidebar">
            <Menu size={16} />
          </IconBtn>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--foreground)] truncate leading-tight">{noteName}</p>
          {tags.length > 0 && (
            <div className="flex items-center gap-1 mt-0.5">
              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="inline-flex rounded-full border border-amber-400/25 bg-amber-400/10 px-2 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* View mode toggle */}
      <div className="flex items-center gap-0.5 shrink-0">
        <ViewBtn mode="preview" current={viewMode} onClick={() => onViewModeChange("preview")} icon={Eye}   label="Preview" />
        <ViewBtn mode="edit"    current={viewMode} onClick={() => onViewModeChange("edit")}    icon={Edit3} label="Edit" />
      </div>

      {/* Right — status (desktop) + delete (mobile) */}
      <div className="hidden sm:flex items-center gap-3 shrink-0 text-[var(--muted)]" style={{ fontSize: "0.7rem" }}>
        <span className="font-mono">{wordCount}w</span>
        {savedLabel && (
          <span className="flex items-center gap-1">
            {isSaving
              ? <span className="text-amber-400">●</span>
              : <Save size={10} />}
            {savedLabel}
          </span>
        )}
      </div>

      <IconBtn onClick={handleViewPublished} title="View published page">
        <Globe size={15} />
      </IconBtn>

      {onDelete && (
        <IconBtn onClick={onDelete} title="Delete note" danger>
          <Trash2 size={15} />
        </IconBtn>
      )}

    </div>
  );
}


function formatRelative(date: Date): string {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 5) return "just now";
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
