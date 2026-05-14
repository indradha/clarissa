import { NextRequest, NextResponse } from "next/server";
import { getNoteTree, createNote, createFolder, searchNotes } from "@/lib/notes";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search");

  if (search) {
    const results = searchNotes(search);
    return NextResponse.json(results);
  }

  const tree = getNoteTree();
  return NextResponse.json(tree);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, folderPath = "", name } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  if (type === "folder") {
    const path = createFolder(folderPath, name);
    return NextResponse.json({ path });
  }

  const note = createNote(folderPath, name);
  return NextResponse.json(note);
}
