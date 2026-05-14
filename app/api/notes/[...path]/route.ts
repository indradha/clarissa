import { NextRequest, NextResponse } from "next/server";
import { getNote, saveNote, deleteNote, deleteFolder, renameNote } from "@/lib/notes";
import fs from "fs";
import path from "path";

const NOTES_DIR = path.join(process.cwd(), "notes");

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { path: pathSegments } = await context.params;
  const notePath = pathSegments.join("/");

  const fullPath = path.join(NOTES_DIR, notePath);
  const isDir = fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory();

  if (isDir) {
    return NextResponse.json({ isFolder: true, path: notePath });
  }

  const mdPath = notePath.endsWith(".md") ? notePath : `${notePath}.md`;
  const note = getNote(mdPath);

  if (!note) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  return NextResponse.json(note);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { path: pathSegments } = await context.params;
  const notePath = pathSegments.join("/");
  const body = await request.json();
  const { content, frontmatter } = body;

  const mdPath = notePath.endsWith(".md") ? notePath : `${notePath}.md`;
  const note = saveNote(mdPath, content ?? "", frontmatter);
  return NextResponse.json(note);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { path: pathSegments } = await context.params;
  const notePath = pathSegments.join("/");
  const body = await request.json();
  const { newName } = body;

  if (!newName) {
    return NextResponse.json({ error: "newName is required" }, { status: 400 });
  }

  const mdPath = notePath.endsWith(".md") ? notePath : `${notePath}.md`;
  const note = renameNote(mdPath, newName);
  return NextResponse.json(note);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { path: pathSegments } = await context.params;
  const notePath = pathSegments.join("/");
  const fullPath = path.join(NOTES_DIR, notePath);

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory()) {
    deleteFolder(notePath);
  } else {
    const mdPath = notePath.endsWith(".md") ? notePath : `${notePath}.md`;
    deleteNote(mdPath);
  }

  return NextResponse.json({ success: true });
}
