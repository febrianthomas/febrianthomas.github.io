import { Editor } from "@tiptap/core";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { postEditorExtensions } from "@/lib/post-editor-extensions";

describe("post format and editor serialization", () => {
  it("retains formatting and strips raw HTML for older Markdown posts", () => {
    const markdown = "## Title\n\n**Bold** and *italic*\n\n- Item\n\n<script>alert(1)</script>";
    const viewer = new Editor({
      element: null,
      editable: false,
      extensions: [...postEditorExtensions(false), Markdown],
      content: markdown,
      contentType: "markdown",
    });
    const html = viewer.getHTML();
    expect(html).toMatch(/<h2>Title<\/h2>/);
    expect(html).toMatch(/<strong>Bold<\/strong>/);
    expect(html).toMatch(/<em>italic<\/em>/);
    expect(html).toMatch(/<ul>[\s\S]*<li>[\s\S]*Item[\s\S]*<\/li>[\s\S]*<\/ul>/);
    expect(html).not.toContain("<script>");
    viewer.destroy();
  });

  it("preserves adjacent and overlapping formatting in editor documents", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "testing  " },
            { type: "text", marks: [{ type: "bold" }], text: "testing  " },
            { type: "text", marks: [{ type: "bold" }, { type: "italic" }], text: "testing" },
          ],
        },
      ],
    };
    const editor = new Editor({ element: null, extensions: [StarterKit], content });
    const saved = JSON.stringify(editor.getJSON());
    editor.destroy();
    const viewer = new Editor({ element: null, editable: false, extensions: [StarterKit], content: JSON.parse(saved) });
    expect(viewer.getJSON()).toEqual(content);
    viewer.destroy();
  });

  it("preserves post links and renders them as safe new-tab links", () => {
    const extensions = postEditorExtensions(true);
    const content = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Example", marks: [{ type: "link", attrs: { href: "https://example.com" } }] }] }],
    };
    const editor = new Editor({ element: null, extensions, content });
    const saved = JSON.stringify(editor.getJSON());
    editor.destroy();
    const viewer = new Editor({ element: null, editable: false, extensions: postEditorExtensions(false), content: JSON.parse(saved) });
    const mark = viewer.state.doc.firstChild!.firstChild!.marks[0];
    const [, attributes] = mark.type.spec.toDOM!(mark, false) as [string, Record<string, string>];
    expect(attributes.href).toBe("https://example.com");
    expect(attributes.target).toBe("_blank");
    expect(attributes.rel).toMatch(/noopener/);
    expect(attributes.rel).toMatch(/noreferrer/);
    viewer.destroy();
  });

  it("preserves rich formatting across save and viewer load", () => {
    const content = {
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Subheading" }] },
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Underlined", marks: [{ type: "underline" }] },
            { type: "text", text: "Struck", marks: [{ type: "strike" }] },
            { type: "text", text: "Inline", marks: [{ type: "code" }] },
          ],
        },
        { type: "codeBlock", content: [{ type: "text", text: "example()" }] },
        { type: "horizontalRule" },
      ],
    };
    const editor = new Editor({ element: null, extensions: postEditorExtensions(true), content });
    const saved = editor.getJSON();
    editor.destroy();
    const viewer = new Editor({ element: null, editable: false, extensions: postEditorExtensions(false), content: saved });
    expect(viewer.getJSON()).toEqual(saved);
    expect(viewer.getJSON().content?.map((node) => node.type)).toEqual(["heading", "paragraph", "codeBlock", "horizontalRule"]);
    expect(viewer.getJSON().content?.[1].content?.map((node) => node.marks?.[0].type)).toEqual(["underline", "strike", "code"]);
    viewer.destroy();
  });

  it("loads older Markdown posts into the editor with their formatting", () => {
    const editor = new Editor({
      element: null,
      extensions: [...postEditorExtensions(true), Markdown],
      content: "## Heading\n\n**Bold** text",
      contentType: "markdown",
    });
    const content = editor.getJSON().content ?? [];
    expect(content[0].type).toBe("heading");
    expect(content[1].content?.[0].marks?.[0].type).toBe("bold");
    editor.destroy();
  });

  it("preserves inline image storagePath through editor document round trip", () => {
    const content = {
      type: "doc",
      content: [{ type: "image", attrs: { src: "https://example.com/image.webp", alt: "Drawing", storagePath: "image.webp" } }],
    };
    const editor = new Editor({ element: null, extensions: postEditorExtensions(true), content });
    expect(editor.getJSON().content?.[0].attrs?.storagePath).toBe("image.webp");
    editor.destroy();
  });
});
