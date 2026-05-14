export interface NoteFile {
  id: string;
  name: string;
  path: string;
  content: string;
  frontmatter: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFolder {
  id: string;
  name: string;
  path: string;
  children: (NoteFile | NoteFolder)[];
  isFolder: true;
}

export type NoteTreeItem = NoteFile | NoteFolder;

export interface NoteTree {
  root: (NoteFile | NoteFolder)[];
}

export type ViewMode = "edit" | "preview";
