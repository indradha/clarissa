"use client";

import { useEffect, useRef, useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImageIcon, Upload, Copy, Check, Trash2 } from "lucide-react";
import { uploadImage, type UploadState } from "@/app/upload/actions";

interface ImageFile {
  name: string;
  url: string;
  size: number;
  modified: string;
}

function fmt(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  }
  return (
    <button onClick={copy} title="Copy markdown" className="p-1.5 rounded-md hover:bg-[var(--dashboard-muted-bg)] text-[var(--muted)] hover:text-[var(--foreground)] transition">
      {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
    </button>
  );
}

const initial: UploadState = { status: "idle" };

export default function ImagesPage() {
  const router = useRouter();
  const [images, setImages] = useState<ImageFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [preview, setPreview] = useState<{ name: string; size: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(uploadImage, initial);

  async function fetchImages() {
    setLoading(true);
    const res = await fetch("/api/images");
    const data = await res.json();
    setImages(data);
    setLoading(false);
  }

  useEffect(() => { fetchImages(); }, []);

  useEffect(() => {
    if (state.status === "success") {
      setPreview(null);
      formRef.current?.reset();
      setShowUpload(false);
      fetchImages();
    }
  }, [state]);

  async function deleteImage(name: string) {
    if (!confirm(`Delete ${name}?`)) return;
    await fetch(`/api/images/${encodeURIComponent(name)}`, { method: "DELETE" });
    fetchImages();
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (!f || !fileRef.current) return;
    const dt = new DataTransfer(); dt.items.add(f);
    fileRef.current.files = dt.files;
    setPreview({ name: f.name, size: f.size });
  }

  return (
    <div className="flex flex-col h-full bg-[var(--background)]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 border-b border-[var(--separator)] bg-[var(--surface)] shrink-0" style={{ height: 56 }}>
        <button
          onClick={() => router.back()}
          className="rounded-lg border border-[var(--separator)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition"
          style={{ minWidth: 36, minHeight: 36 }}
        ><ArrowLeft size={15} /></button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <ImageIcon size={15} className="text-[var(--muted)] shrink-0" />
          <p className="text-sm font-semibold text-[var(--foreground)]">Images</p>
          {!loading && <span className="text-xs text-[var(--muted)]">({images.length})</span>}
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-1.5 px-3 rounded-lg bg-linear-to-r from-amber-400 to-orange-500 text-white text-xs font-semibold shadow-sm hover:opacity-90 transition"
          style={{ minHeight: 34 }}
        >
          <Upload size={13} />
          Upload
        </button>
      </div>

      {/* Upload panel */}
      {showUpload && (
        <div className="border-b border-[var(--separator)] bg-[var(--surface)] px-4 py-4">
          <form ref={formRef} action={action} className="flex flex-col gap-3 max-w-lg">
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed cursor-pointer flex items-center justify-center gap-3 px-4 py-5 transition ${
                dragging ? "border-amber-400 bg-amber-400/5" : preview ? "border-green-500/40 bg-green-500/5" : "border-[var(--separator)] hover:border-amber-400/50"
              }`}
            >
              <input ref={fileRef} type="file" name="file" accept="image/*" className="sr-only"
                onChange={e => { const f = e.target.files?.[0]; setPreview(f ? { name: f.name, size: f.size } : null); }} />
              {preview ? (
                <p className="text-sm font-medium text-[var(--foreground)]">{preview.name} <span className="text-[var(--muted)] font-normal">({fmt(preview.size)})</span></p>
              ) : (
                <p className="text-sm text-[var(--muted)]"><span className="text-amber-500 font-medium">Choose file</span> or drag & drop</p>
              )}
            </div>
            <div className="flex gap-2">
              <input type="text" name="name" placeholder="Custom filename (optional)"
                className="flex-1 rounded-lg border border-[var(--separator)] bg-[var(--field-background)] px-3 py-2 text-sm text-[var(--field-foreground)] placeholder:text-[var(--muted)] outline-none focus:border-amber-400 transition" />
              <button type="button" onClick={() => { setShowUpload(false); setPreview(null); formRef.current?.reset(); }}
                className="px-3 rounded-lg border border-[var(--separator)] text-sm text-[var(--muted)] hover:bg-[var(--dashboard-muted-bg)] transition">
                Cancel
              </button>
              <button type="submit" disabled={pending || !preview}
                className="px-4 rounded-lg bg-linear-to-r from-amber-400 to-orange-500 text-white text-sm font-semibold disabled:opacity-40 transition">
                {pending ? "Uploading…" : "Upload"}
              </button>
            </div>
            {state.status === "error" && <p className="text-xs text-red-500">{state.message}</p>}
          </form>
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-[var(--muted)] text-sm">Loading…</div>
        ) : images.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-center">
            <ImageIcon size={32} className="text-[var(--muted)] opacity-40" />
            <p className="text-sm text-[var(--muted)]">No images yet</p>
            <button onClick={() => setShowUpload(true)} className="text-xs text-amber-500 font-medium hover:text-amber-600 transition">Upload your first image</button>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
            {images.map(img => (
              <div key={img.name} className="group rounded-xl border border-[var(--separator)] bg-[var(--surface)] overflow-hidden hover:border-amber-400/30 transition shadow-sm">
                <div className="aspect-square bg-[var(--dashboard-muted-bg)] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="px-2 py-2">
                  <p className="text-xs font-medium text-[var(--foreground)] truncate" title={img.name}>{img.name.replace(/\.webp$/, "")}</p>
                  <p className="text-[10px] text-[var(--muted)] mt-0.5">{fmt(img.size)}</p>
                  <div className="flex items-center justify-between mt-1">
                    <CopyBtn text={`![${img.name.replace(/\.webp$/, "")}](${img.url})`} />
                    <button onClick={() => deleteImage(img.name)} className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/20 text-[var(--muted)] hover:text-red-500 transition">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
