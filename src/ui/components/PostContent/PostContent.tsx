"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor } from "@tiptap/react";
import { useState } from "react";
import { postEditorExtensions } from "@/lib/post-editor-extensions";
import { ImageLightboxDialog } from "@/ui/components/ImageLightbox/ImageLightbox";
import { useLanguage } from "@/ui/components/LanguageProvider/LanguageProvider";

function resolveBodyContent(body: string, format: "tiptap" | "markdown") {
  if (format === "markdown") return body;
  try {
    return JSON.parse(body);
  } catch {
    return { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: body }] }] };
  }
}

export function PostContent({ body, format = "tiptap" }: { body: string; format?: "tiptap" | "markdown" }) {
  const { text } = useLanguage();
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);
  const editor = useEditor(
    {
      immediatelyRender: false,
      editable: false,
      extensions:
        format === "markdown"
          ? [...postEditorExtensions(false, text.post.openImage), Markdown]
          : postEditorExtensions(false, text.post.openImage),
      content: resolveBodyContent(body, format),
      contentType: format === "markdown" ? "markdown" : "json",
      editorProps: { attributes: { class: "post-rich-content text-lg leading-8 text-zinc-700 dark:text-zinc-200" } },
    },
    [body, format, text.post.openImage],
  );

  function openImage(target: EventTarget | null) {
    if (target instanceof HTMLImageElement) setImage({ src: target.src, alt: target.alt });
  }

  return (
    <>
      <div
        onClick={(event) => openImage(event.target)}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && event.target instanceof HTMLImageElement) {
            event.preventDefault();
            openImage(event.target);
          }
        }}
      >
        <EditorContent editor={editor} />
      </div>
      <Dialog.Root
        open={Boolean(image)}
        onOpenChange={(open) => {
          if (!open) setImage(null);
        }}
      >
        {image && <ImageLightboxDialog src={image.src} alt={image.alt} />}
      </Dialog.Root>
    </>
  );
}
