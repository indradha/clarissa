"use client";

import { FilePlus, FolderPlus, ImageUp } from "lucide-react";
import { useRouter } from "next/navigation";

interface BottomLauncherProps {
  onNewNote: () => void;
  onNewFolder: () => void;
}

export default function BottomLauncher({ onNewNote, onNewFolder }: BottomLauncherProps) {
  const router = useRouter();

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-6 bg-[var(--surface)] border-t border-[var(--separator)]"
      style={{
        height: 64,
        paddingBottom: "env(safe-area-inset-bottom)",
        boxShadow: "0 -1px 0 var(--separator), 0 -8px 24px oklch(0 0 0 / 0.06)",
      }}
    >
      <LauncherBtn icon={FolderPlus} label="Folder" onClick={onNewFolder} />

      {/* Primary — New Note */}
      <button
        onClick={onNewNote}
        className="flex flex-col items-center justify-center gap-1 -mt-5 w-16 h-16 rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-lg active:scale-95 transition-transform"
        style={{ boxShadow: "0 4px 16px oklch(78% 0.18 75 / 0.45)" }}
        aria-label="New note"
      >
        <FilePlus size={22} />
      </button>

      <LauncherBtn icon={ImageUp} label="Images" onClick={() => router.push("/images")} />
    </div>
  );
}

function LauncherBtn({
  icon: Icon, label, onClick,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1 w-14 h-full text-[var(--muted)] hover:text-[var(--foreground)] active:text-[var(--foreground)] transition-colors"
      aria-label={label}
    >
      <Icon size={20} />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
