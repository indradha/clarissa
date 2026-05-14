import { notFound } from "next/navigation";
import { getNoteBySlug } from "@/lib/notes";
import { pathToSlug } from "@/lib/slug";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import { PenLine } from "lucide-react";
import ShareButton from "@/components/ShareButton";

type Props = { params: Promise<{ path: string[] }> };

export default async function SharedNotePage({ params }: Props) {
  const { path: segments } = await params;
  const slug = segments.join("/");
  const note = getNoteBySlug(slug);
  if (!note) notFound();

  const title = (note.frontmatter?.title as string) || note.name;
  const shareUrl = `https://clarissa.dhacodes.com/note/${pathToSlug(note.path)}`;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--separator)] bg-[var(--surface)] px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <div className="w-7 h-7 rounded-lg bg-linear-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0">
          <PenLine size={13} className="text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--foreground)] truncate">{title}</p>
          <p className="text-[10px] text-[var(--muted)]">clarissa.dhacodes.com</p>
        </div>
        <ShareButton title={title} url={shareUrl} />
      </header>

      <main>
        <div className="markdown-preview">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkBreaks]}
            rehypePlugins={[rehypeHighlight, rehypeRaw]}
          >
            {note.content}
          </ReactMarkdown>
        </div>
      </main>
    </div>
  );
}

export async function generateMetadata({ params }: Props) {
  const { path: segments } = await params;
  const slug = segments.join("/");
  const note = getNoteBySlug(slug);
  if (!note) return { title: "Note not found" };

  const title = (note.frontmatter?.title as string) || note.name;
  const description = note.content.replace(/#+\s/g, "").slice(0, 160).trim();

  return {
    title: `${title} — Clarissa`,
    description,
    openGraph: { title, description, type: "article" },
  };
}
