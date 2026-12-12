// @vitest-environment node
import { Editor } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { postEditorExtensions } from "@/lib/post-editor-extensions";
import { hasYoutubeVideo, youtubeEmbedUrl } from "@/lib/youtube";

describe("YouTube utilities", () => {
  it("normalizes supported YouTube links and rejects other URLs", () => {
    const embed = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=20",
      "https://youtu.be/dQw4w9WgXcQ?si=example",
      "https://youtube.com/shorts/dQw4w9WgXcQ",
      "https://www.youtube.com/live/dQw4w9WgXcQ",
      embed,
    ]) {
      expect(youtubeEmbedUrl(url)).toBe(embed);
    }
    for (const url of [
      "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ",
      "https://youtube.com@evil.test/watch?v=dQw4w9WgXcQ",
      "https://youtube.com/watch?v=short",
      "https://example.com/",
      "not a link",
    ]) {
      expect(youtubeEmbedUrl(url)).toBeNull();
    }
  });

  it("persists YouTube embeds across save and renders a restricted playable iframe", () => {
    const editor = new Editor({
      element: null,
      extensions: postEditorExtensions(true),
      content: { type: "doc", content: [{ type: "paragraph" }] },
    });
    const src = youtubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")!;
    expect(editor.commands.setYoutubeVideo({ src })).toBe(true);
    const saved = editor.getJSON();
    expect(hasYoutubeVideo(JSON.stringify(saved))).toBe(true);
    editor.destroy();

    const viewer = new Editor({
      element: null,
      editable: false,
      extensions: postEditorExtensions(false),
      content: saved,
    });
    expect(viewer.getJSON()).toEqual(saved);
    const node = viewer.state.doc.firstChild!;
    const rendered = node.type.spec.toDOM!(node) as [string, unknown, [string, Record<string, string>]];
    expect(rendered[0]).toBe("div");
    expect(rendered[2][0]).toBe("iframe");
    expect(rendered[2][1].src).toBe(src);
    expect(rendered[2][1].loading).toBe("lazy");
    viewer.destroy();
  });

  it("embeds pasted standalone YouTube links while passing through selected text and other links", () => {
    const editor = new Editor({
      element: null,
      extensions: postEditorExtensions(true),
      content: { type: "doc", content: [{ type: "paragraph" }] },
    });
    const plugin = editor.extensionManager.plugins.find((item) =>
      (item as unknown as { key: string }).key.startsWith("pasteYoutube$"),
    );
    expect(plugin).toBeDefined();
    const paste = (value: string, empty: boolean) =>
      plugin!.props.handlePaste!.call(
        plugin!,
        { state: { selection: { empty } } } as never,
        { clipboardData: { getData: () => value } } as unknown as ClipboardEvent,
        null as never,
      );
    expect(paste("https://example.com/", true)).toBe(false);
    expect(paste("https://youtu.be/dQw4w9WgXcQ", false)).toBe(false);
    expect(paste("https://youtu.be/dQw4w9WgXcQ", true)).toBe(true);
    expect(hasYoutubeVideo(JSON.stringify(editor.getJSON()))).toBe(true);
    editor.destroy();
  });

  it("rejects malformed or non-YouTube content in video-only validation", () => {
    expect(hasYoutubeVideo("not json")).toBe(false);
    expect(
      hasYoutubeVideo(JSON.stringify({ type: "doc", content: [{ type: "youtube", attrs: { src: "https://evil.test/embed/dQw4w9WgXcQ" } }] })),
    ).toBe(false);
  });
});
