export function toSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[|]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

/** "Folder/My Note.md" → "folder/my-note" */
export function pathToSlug(notePath: string): string {
  return notePath
    .replace(/\.md$/, "")
    .split("/")
    .map(toSlug)
    .join("/");
}
