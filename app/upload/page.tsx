'use client'

import { useActionState, useRef, useState } from 'react'
import { uploadImage, UploadState } from './actions'

const initial: UploadState = { status: 'idle' }

function fmt(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function UploadPage() {
  const [state, action, pending] = useActionState(uploadImage, initial)
  const [preview, setPreview] = useState<{ name: string; size: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const snippetRef = useRef<HTMLElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    setPreview(f ? { name: f.name, size: f.size } : null)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (!f || !fileRef.current) return
    const dt = new DataTransfer()
    dt.items.add(f)
    fileRef.current.files = dt.files
    setPreview({ name: f.name, size: f.size })
  }

  function handleSnippetTap() {
    if (!snippetRef.current) return
    const sel = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(snippetRef.current)
    sel?.removeAllRanges()
    sel?.addRange(range)
    try { document.execCommand('copy') } catch {}
  }

  const resized =
    state.status === 'success' &&
    state.originalSize !== undefined &&
    state.finalSize !== undefined &&
    state.finalSize < state.originalSize

  return (
    <main className="min-h-screen bg-[#0e0e0f] text-[#c9cdd4] flex flex-col items-center justify-start px-4 pt-12 pb-24 font-mono">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');
        .upload-root { font-family: 'JetBrains Mono', monospace; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        .cursor::after { content:'_'; animation: blink 1.1s step-end infinite; color:#f0a500; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.35s ease both; }
        @keyframes spin { to{transform:rotate(360deg)} }
        .spin { animation: spin 0.8s linear infinite; }
      `}</style>

      <div className="upload-root w-full max-w-md fade-up">

        {/* Header */}
        <div className="mb-8">
          <p className="text-[#f0a500] text-xs tracking-widest uppercase mb-1">clarissa /</p>
          <h1 className="text-[#e8eaed] text-xl font-semibold cursor">attach image</h1>
        </div>

        <form ref={formRef} action={action} className="space-y-4">

          {/* Drop zone */}
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`
              relative border rounded-md cursor-pointer select-none transition-all duration-200
              flex flex-col items-center justify-center gap-2 py-10 px-6 text-center
              ${dragging
                ? 'border-[#f0a500] bg-[#f0a50010] shadow-[0_0_20px_#f0a50022]'
                : preview
                  ? 'border-[#2e8b57] bg-[#0d1a12]'
                  : 'border-[#2a2a2e] hover:border-[#444450] bg-[#131316]'
              }
            `}
          >
            <input
              ref={fileRef}
              type="file"
              name="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
            />

            {preview ? (
              <>
                <svg className="w-8 h-8 text-[#2e8b57]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-[#e8eaed] text-sm font-medium break-all">{preview.name}</span>
                <span className="text-[#6b7280] text-xs">{fmt(preview.size)}{preview.size > 300 * 1024 && <span className="text-[#f0a500] ml-2">→ will resize</span>}</span>
                <span className="text-[#444450] text-xs mt-1">tap to change</span>
              </>
            ) : (
              <>
                <svg className="w-9 h-9 text-[#3a3a42]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-[#6b7280] text-sm">tap to select · or drag & drop</span>
                <span className="text-[#3a3a42] text-xs">jpg, png, webp, heic</span>
              </>
            )}
          </div>

          {/* Custom name */}
          <div>
            <label className="block text-[#6b7280] text-xs mb-1.5 tracking-wide">
              filename <span className="text-[#3a3a42]">(optional)</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. img-01-sashimi-dashboard"
              className="w-full bg-[#131316] border border-[#2a2a2e] rounded-md px-3 py-2.5 text-sm text-[#c9cdd4] placeholder-[#3a3a42] focus:outline-none focus:border-[#f0a500] focus:ring-1 focus:ring-[#f0a50044] transition-colors"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={pending || !preview}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-md text-sm font-semibold transition-all duration-200
              bg-[#f0a500] text-[#0e0e0f] hover:bg-[#f7b731] active:scale-[0.98]
              disabled:opacity-30 disabled:cursor-not-allowed disabled:scale-100"
          >
            {pending ? (
              <>
                <svg className="spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v3m0 12v3M3 12h3m12 0h3m-2.636-6.364l-2.121 2.121M8.757 15.243l-2.121 2.121m0-12.728l2.121 2.121m6.364 6.364l2.121 2.121"/>
                </svg>
                uploading…
              </>
            ) : 'upload'}
          </button>
        </form>

        {/* Success */}
        {state.status === 'success' && (
          <div className="mt-6 fade-up space-y-3">
            <div className="flex items-center gap-2 text-[#2e8b57] text-xs">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
              </svg>
              <span>saved as <span className="text-[#e8eaed]">{state.filename}</span></span>
            </div>

            {resized && (
              <div className="text-xs text-[#6b7280] flex items-center gap-1.5">
                <span className="text-[#c9cdd4]">{fmt(state.originalSize!)}</span>
                <span>→</span>
                <span className="text-[#2e8b57]">{fmt(state.finalSize!)}</span>
                <span className="bg-[#2e8b5722] text-[#2e8b57] px-1.5 py-0.5 rounded text-[10px] tracking-wide">resized</span>
              </div>
            )}

            <div>
              <p className="text-[#6b7280] text-xs mb-1.5">markdown — tap to copy</p>
              <div
                onClick={handleSnippetTap}
                className="bg-[#131316] border border-[#2a2a2e] rounded-md px-3 py-2.5 cursor-pointer hover:border-[#f0a500] transition-colors active:border-[#f7b731]"
              >
                <code ref={snippetRef} className="text-[#f0a500] text-sm break-all select-all">
                  {state.markdown}
                </code>
              </div>
            </div>

            <button
              onClick={() => { setPreview(null); formRef.current?.reset() }}
              className="text-xs text-[#444450] hover:text-[#6b7280] transition-colors"
            >
              upload another
            </button>
          </div>
        )}

        {/* Error */}
        {state.status === 'error' && (
          <div className="mt-4 fade-up flex items-start gap-2 text-[#ef4444] text-sm bg-[#1a0a0a] border border-[#3a1515] rounded-md px-3 py-2.5">
            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {state.message}
          </div>
        )}

      </div>
    </main>
  )
}
