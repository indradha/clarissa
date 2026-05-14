"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Table, TableRow, TableHeader, TableCell } from "@tiptap/extension-table";
import { Markdown } from "tiptap-markdown";
import { useEffect, useRef } from "react";

interface InlineEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function InlineEditor({ value, onChange }: InlineEditorProps) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const isProgrammaticUpdate = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: true }),
      Image.configure({ inline: false, allowBase64: false }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Markdown.configure({ html: false, transformCopiedText: true }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "markdown-preview tiptap-inline focus:outline-none",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor }) => {
      if (isProgrammaticUpdate.current) return;
      const md = (editor.storage as any).markdown.getMarkdown();
      onChangeRef.current(md);
    },
  });

  // Sync when switching notes
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const current = (editor.storage as any).markdown.getMarkdown();
    if (current !== value) {
      isProgrammaticUpdate.current = true;
      editor.commands.setContent(value);
      // Reset flag after TipTap's synchronous update cycle
      setTimeout(() => { isProgrammaticUpdate.current = false; }, 0);
    }
  }, [value, editor]);

  return (
    <div className="h-full overflow-y-auto" style={{ background: "transparent" }}>
      <EditorContent editor={editor} className="h-full" />
    </div>
  );
}
