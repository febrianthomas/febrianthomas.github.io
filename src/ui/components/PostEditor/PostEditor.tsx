"use client";

import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect } from "react";
import { resolvePostEditorContent } from "@/lib/post-content";
import { postEditorExtensions } from "@/lib/post-editor-extensions";
import type { PostEditorValue, PublishedPost } from "@/types/post";
import { PostEditorToolbar } from "@/ui/components/PostEditor/PostEditorToolbar";

export function PostEditor({
  onChange,
  onReady,
  onImage,
  disabled,
  initialPost,
}: {
  onChange: (value: PostEditorValue) => void;
  onReady?: (value: PostEditorValue) => void;
  onImage: (file: File) => string | null;
  disabled: boolean;
  initialPost?: PublishedPost | null;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [...postEditorExtensions(true), Markdown],
    content: resolvePostEditorContent(initialPost),
    contentType: initialPost?.body_format === "markdown" ? "markdown" : "json",
    editorProps: {
      attributes: {
        id: "post-body",
        role: "textbox",
        "aria-multiline": "true",
        "aria-required": "true",
        "aria-labelledby": "post-body-label",
        "aria-describedby": "post-link-help",
        class: "post-rich-content min-h-48 px-4 py-3 outline-hidden",
      },
    },
    onUpdate: ({ editor }) => onChange({ document: JSON.stringify(editor.getJSON()), plainText: editor.getText() }),
    onCreate: ({ editor }) => onReady?.({ document: JSON.stringify(editor.getJSON()), plainText: editor.getText() }),
  });

  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  function handleInsertImage(file: File, alt: string, caption: string) {
    const src = onImage(file);
    if (!src || !editor) return;
    const chain = editor.chain().focus().setImage({ src, alt });
    if (caption) chain.insertContent({ type: "paragraph", content: [{ type: "text", text: caption }] });
    chain.run();
  }

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-zinc-300 bg-white focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:focus-within:border-zinc-300 dark:focus-within:ring-zinc-300">
      <PostEditorToolbar editor={editor} disabled={disabled} onInsertImage={handleInsertImage} />
      <EditorContent editor={editor} />
    </div>
  );
}
