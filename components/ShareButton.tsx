"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

export default function ShareButton({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  function handle() {
    if (typeof navigator.share === "function") {
      navigator.share({ title, url }).catch(() => {});
      return;
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(() => flash()).catch(() => fallback());
    } else {
      fallback();
    }
  }

  function fallback() {
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    try { document.execCommand("copy"); flash(); } catch {}
    document.body.removeChild(ta);
  }

  function flash() { setCopied(true); setTimeout(() => setCopied(false), 2000); }

  return (
    <button
      onClick={handle}
      title={copied ? "Link copied!" : "Share"}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--separator)] bg-[var(--surface)] text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--dashboard-muted-bg)] transition shadow-sm shrink-0"
      style={{ minHeight: 34 }}
    >
      <Share2 size={13} className={copied ? "text-green-500" : ""} />
      <span>{copied ? "Copied!" : "Share"}</span>
    </button>
  );
}
