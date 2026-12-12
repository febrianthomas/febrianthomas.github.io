// @vitest-environment node
import { describe, expect, it } from "vitest";
import { MAX_POST_BODY_LENGTH, MAX_POST_TAG_LENGTH, MAX_POST_TAGS } from "@/constants/post";
import { arePostTagsValid, extractPostFormValues, isValidUuid, parsePostTags, validatePostInput } from "@/lib/post-form";

describe("post form validation", () => {
  it("extracts and normalizes FormData values", () => {
    const form = new FormData();
    form.set("title", "  Hello  ");
    form.set("description", "  Notes  ");
    form.set("imageAlt", "  Alt  ");
    form.set("imageCaption", "  Caption  ");
    form.set("tags", " Art, sketch , art ");
    form.set("featured", "on");

    expect(extractPostFormValues(form)).toEqual({
      title: "Hello",
      description: "Notes",
      imageAlt: "Alt",
      imageCaption: "Caption",
      tags: ["art", "sketch"],
      featured: true,
    });
  });
  it("validates UUIDs and rejects malformed values", () => {
    expect(isValidUuid("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
    expect(isValidUuid("123E4567-E89B-12D3-A456-426614174000")).toBe(true);
    expect(isValidUuid(null)).toBe(false);
    expect(isValidUuid("not-a-uuid")).toBe(false);
  });

  it("trims, lowercases, deduplicates, and drops empty tags", () => {
    expect(parsePostTags(" Art, sketch , art, , 2D ")).toEqual(["art", "sketch", "2d"]);
  });

  it("enforces tag count and length limits", () => {
    const validTags = Array.from({ length: MAX_POST_TAGS }, (_, i) => `t${i}`);
    expect(arePostTagsValid(validTags)).toBe(true);
    expect(arePostTagsValid([...validTags, "extra"])).toBe(false);
    expect(arePostTagsValid(["a".repeat(MAX_POST_TAG_LENGTH + 1)])).toBe(false);
  });

  it("validates tags, required text or YouTube embed, body length, and image", () => {
    const base = {
      title: "Title",
      description: "Description",
      body: JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Hello" }] }] }),
      plainText: "Hello",
      tags: ["art"],
      checkBodyLength: true,
      image: null,
    };
    expect(validatePostInput(base)).toBeNull();
    expect(validatePostInput({ ...base, tags: Array.from({ length: MAX_POST_TAGS + 1 }, (_, i) => `t${i}`) })).toBe("tagsInvalid");
    expect(validatePostInput({ ...base, plainText: "   " })).toBe("requiredFields");
    expect(
      validatePostInput({
        ...base,
        plainText: "",
        body: JSON.stringify({ type: "doc", content: [{ type: "youtube", attrs: { src: "https://youtu.be/dQw4w9WgXcQ" } }] }),
      }),
    ).toBeNull();
    expect(validatePostInput({ ...base, body: "a".repeat(MAX_POST_BODY_LENGTH + 1) })).toBe("bodyTooLong");
    expect(validatePostInput({ ...base, checkBodyLength: false, body: "a".repeat(MAX_POST_BODY_LENGTH + 1) })).toBeNull();
    expect(validatePostInput({ ...base, image: new File(["bad"], "icon.svg", { type: "image/svg+xml" }) })).toBe("imageInvalid");
  });
});
