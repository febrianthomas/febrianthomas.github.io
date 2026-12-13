import type { PublishedPost } from "@/types/post";

export function resolvePostViewerContent(body: string, format: "tiptap" | "markdown") {
  if (format === "markdown") return body;
  try {
    return JSON.parse(body);
  } catch {
    return {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: body }] }],
    };
  }
}

export function resolvePostEditorContent(initialPost?: PublishedPost | null) {
  if (!initialPost) return undefined;
  if (initialPost.body_format === "tiptap") return JSON.parse(initialPost.body);
  if (initialPost.body_format === "markdown") return initialPost.body;
  return {
    type: "doc",
    content: initialPost.body.split("\n").map((line) => ({
      type: "paragraph",
      content: line ? [{ type: "text", text: line }] : [],
    })),
  };
}
