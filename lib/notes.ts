import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { v4 as uuidv4 } from "uuid";
import type { NoteFile, NoteFolder, NoteTreeItem } from "./types";
import { pathToSlug } from "./slug";

const NOTES_DIR = path.join(process.cwd(), "notes");

function ensureNotesDir() {
  if (!fs.existsSync(NOTES_DIR)) {
    fs.mkdirSync(NOTES_DIR, { recursive: true });
  }
}

function pathToId(filePath: string): string {
  return filePath.replace(NOTES_DIR, "").replace(/^\//, "");
}

function buildTree(dir: string): (NoteFile | NoteFolder)[] {
  ensureNotesDir();
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const items: NoteTreeItem[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = pathToId(fullPath);

    if (entry.isDirectory()) {
      const folder: NoteFolder = {
        id: relativePath,
        name: entry.name,
        path: relativePath,
        children: buildTree(fullPath),
        isFolder: true,
      };
      items.push(folder);
    } else if (entry.name.endsWith(".md")) {
      const rawContent = fs.readFileSync(fullPath, "utf-8");
      const { data, content } = matter(rawContent);
      const stat = fs.statSync(fullPath);

      const note: NoteFile = {
        id: relativePath,
        name: entry.name.replace(/\.md$/, ""),
        path: relativePath,
        content,
        frontmatter: data,
        createdAt: stat.birthtime.toISOString(),
        updatedAt: stat.mtime.toISOString(),
      };
      items.push(note);
    }
  }

  return items.sort((a, b) => {
    const aIsFolder = "isFolder" in a;
    const bIsFolder = "isFolder" in b;
    if (aIsFolder && !bIsFolder) return -1;
    if (!aIsFolder && bIsFolder) return 1;
    return a.name.localeCompare(b.name);
  });
}

export function getNoteTree() {
  ensureNotesDir();
  return buildTree(NOTES_DIR);
}

export function getNote(notePath: string): NoteFile | null {
  ensureNotesDir();
  const fullPath = path.join(NOTES_DIR, notePath);
  if (!fs.existsSync(fullPath)) return null;

  const rawContent = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = matter(rawContent);
  const stat = fs.statSync(fullPath);

  const fileName = path.basename(fullPath, ".md");
  return {
    id: notePath,
    name: fileName,
    path: notePath,
    content,
    frontmatter: data,
    createdAt: stat.birthtime.toISOString(),
    updatedAt: stat.mtime.toISOString(),
  };
}

export function saveNote(notePath: string, content: string, frontmatter?: Record<string, unknown>): NoteFile {
  ensureNotesDir();
  const fullPath = path.join(NOTES_DIR, notePath);
  const dir = path.dirname(fullPath);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const raw = frontmatter && Object.keys(frontmatter).length > 0
    ? matter.stringify(content, frontmatter)
    : content;

  fs.writeFileSync(fullPath, raw, "utf-8");

  return getNote(notePath)!;
}

export function createNote(folderPath: string, name: string): NoteFile {
  const cleanName = name.replace(/\.md$/, "");
  const notePath = folderPath ? `${folderPath}/${cleanName}.md` : `${cleanName}.md`;
  const fullPath = path.join(NOTES_DIR, notePath);

  if (fs.existsSync(fullPath)) {
    throw new Error(`Note "${cleanName}" already exists`);
  }

  const now = new Date().toISOString().split("T")[0];
  const initial = `---\ntitle: ${cleanName}\ntags: []\ncreated: ${now}\n---\n\n# ${cleanName}\n\n`;
  fs.writeFileSync(fullPath, initial, "utf-8");

  return getNote(notePath)!;
}

export function createFolder(parentPath: string, name: string): string {
  const folderPath = parentPath ? `${parentPath}/${name}` : name;
  const fullPath = path.join(NOTES_DIR, folderPath);

  if (fs.existsSync(fullPath)) {
    throw new Error(`Folder "${name}" already exists`);
  }

  fs.mkdirSync(fullPath, { recursive: true });
  return folderPath;
}

export function deleteNote(notePath: string): void {
  const fullPath = path.join(NOTES_DIR, notePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

export function deleteFolder(folderPath: string): void {
  const fullPath = path.join(NOTES_DIR, folderPath);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath, { recursive: true, force: true });
  }
}

export function renameNote(oldPath: string, newName: string): NoteFile {
  const fullOldPath = path.join(NOTES_DIR, oldPath);
  const dir = path.dirname(fullOldPath);
  const newFileName = newName.endsWith(".md") ? newName : `${newName}.md`;
  const fullNewPath = path.join(dir, newFileName);
  const newRelativePath = pathToId(fullNewPath);

  fs.renameSync(fullOldPath, fullNewPath);
  return getNote(newRelativePath)!;
}

function flattenNotesFromTree(items: NoteTreeItem[]): NoteFile[] {
  const out: NoteFile[] = [];
  for (const item of items) {
    if ("isFolder" in item) out.push(...flattenNotesFromTree(item.children));
    else out.push(item);
  }
  return out;
}

export function getNoteBySlug(slug: string): NoteFile | null {
  const all = flattenNotesFromTree(buildTree(NOTES_DIR));
  return all.find((n) => pathToSlug(n.path) === slug) ?? null;
}

export function searchNotes(query: string): NoteFile[] {
  ensureNotesDir();
  const results: NoteFile[] = [];

  function searchDir(dir: string) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        searchDir(fullPath);
      } else if (entry.name.endsWith(".md")) {
        const relativePath = pathToId(fullPath);
        const note = getNote(relativePath);
        if (note) {
          const lowerQuery = query.toLowerCase();
          if (
            note.name.toLowerCase().includes(lowerQuery) ||
            note.content.toLowerCase().includes(lowerQuery)
          ) {
            results.push(note);
          }
        }
      }
    }
  }

  searchDir(NOTES_DIR);
  return results;
}
