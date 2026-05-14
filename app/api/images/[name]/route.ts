import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

type Ctx = { params: Promise<{ name: string }> };

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { name } = await ctx.params;
  const safe = path.basename(name);
  const fullPath = path.join(UPLOADS_DIR, safe);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  return NextResponse.json({ ok: true });
}
