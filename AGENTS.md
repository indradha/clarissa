<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Codebase Structure

## Stack
- Next.js (App Router), React, TypeScript, Tailwind CSS v4
- CodeMirror 6 for the markdown editor (`@codemirror/*`)
- `react-markdown` + `remark-gfm` + `rehype-highlight` for the markdown preview
- `lucide-react` for icons

## Key files
- `app/globals.css` — all CSS including markdown-preview styles and CodeMirror overrides
- `app/layout.tsx` — root layout, font loading (Figtree, JetBrains Mono)
- `app/page.tsx` — entry point, renders `<ClarissaApp />`
- `app/manifest.ts` — PWA manifest
- `app/api/notes/route.ts` — REST API for listing/creating notes
- `app/api/notes/[...path]/route.ts` — REST API for get/update/delete by path
- `app/upload/` — image upload feature
- `components/ClarissaApp.tsx` — root app component, manages note list and routing
- `components/Workspace.tsx` — main editor/preview area, owns `viewMode` state (default: `"preview"`)
- `components/Editor.tsx` — CodeMirror 6 editor with warm-ink theme; uses `var(--foreground)` for text color
- `components/Preview.tsx` — rendered markdown via `react-markdown`
- `components/Toolbar.tsx` — top bar with view-mode toggle (Preview | Edit); no split mode
- `components/Sidebar.tsx` — note list/navigation drawer
- `components/Dialog.tsx` — modal dialog component
- `components/ThemeApplier.tsx` — applies dark/light theme class to `<html>`
- `components/ServiceWorkerRegistrar.tsx` — registers PWA service worker
- `components/usePullToRefresh.ts` — custom hook for pull-to-refresh on mobile
- `lib/types.ts` — shared TypeScript types (`NoteFile`, `NoteFolder`, `ViewMode = "edit" | "preview"`)
- `notes/` — where note `.md` files are stored on disk
- `public/sw.js` — service worker script

## Design tokens
CSS variables are defined in `:root` (light) and `.dark` (dark) in `globals.css`. Key vars: `--background`, `--foreground`, `--surface`, `--muted`, `--accent`, `--separator`.

## View modes
- Default is `"preview"` (rendered markdown, click anywhere to switch to edit mode)
- `"edit"` shows the CodeMirror editor
- Split mode was removed

## Markdown preview editing
Clicking anywhere on the preview area auto-switches to `"edit"` mode. A "click to edit" hint appears on hover.

## Build & Deploy
After making any code changes, always build and restart:
```
npm run build
pm2 restart clarissa
```
The PM2 process name is `clarissa` (id 12). Build uses Turbopack and completes in ~25s.
