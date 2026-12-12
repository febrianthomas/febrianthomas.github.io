// @vitest-environment node
import { describe, expect, it } from "vitest";
import { adjacentPosts, formatPostDate, matchesPost, postBodyText, sortPosts } from "@/lib/post-list";

const post = {
  title: "My Artwork",
  description: "A sketch",
  tags: ["drawing"],
  body_format: "tiptap",
  body: JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "A colorful dragon" }] }] }),
};

describe("post list helpers", () => {
  it("matches title, description, tags, and rich post content", () => {
    for (const term of ["ARTWORK", "sketch", "drawing", "colorful dragon"]) {
      expect(matchesPost(post, term, "")).toBe(true);
    }
    expect(matchesPost(post, "missing", "")).toBe(false);
    expect(matchesPost(post, "dragon", "drawing")).toBe(true);
    expect(matchesPost(post, "dragon", "other")).toBe(false);
  });

  it("computes previous and next in publication order independently of featured order", () => {
    const posts = [
      { id: "c", created_at: "2026-01-03" },
      { id: "a", created_at: "2026-01-01" },
      { id: "b", created_at: "2026-01-02" },
    ];
    expect(adjacentPosts(posts, "b")).toEqual({ previous: posts[1], next: posts[0] });
    expect(adjacentPosts(posts, "missing")).toEqual({ previous: null, next: null });
  });

  it("places featured posts first even after editing", () => {
    const posts = [
      { id: "a", created_at: "2026-01-01", featured: true },
      { id: "b", created_at: "2026-01-02", featured: false },
    ];
    expect(sortPosts(posts).map((item) => item.id)).toEqual(["a", "b"]);
    expect(sortPosts([{ ...posts[0], featured: false }, posts[1]]).map((item) => item.id)).toEqual(["b", "a"]);
  });

  it("handles malformed rich content and UTC dates predictably", () => {
    expect(postBodyText("not json", "tiptap")).toBe("");
    expect(formatPostDate("2026-11-09T01:00:00Z")).toBe("November 9, 2026");
    expect(formatPostDate("2026-11-09T01:00:00Z", "id")).toBe("9 November 2026");
  });
});
