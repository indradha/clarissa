import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

export async function GET() {
  if (!fs.existsSync(UPLOADS_DIR)) return NextResponse.json([]);
  const files = fs.readdirSync(UPLOADS_DIR)
    .filter(f => /\.(webp|png|jpg|jpeg|gif|svg)$/i.test(f))
    .map(f => {
      const stat = fs.statSync(path.join(UPLOADS_DIR, f));
      return { name: f, url: `/uploads/${f}`, size: stat.size, modified: stat.mtime.toISOString() };
    })
    .sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime());
  return NextResponse.json(files);
}
