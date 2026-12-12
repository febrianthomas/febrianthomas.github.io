// @vitest-environment node
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { deletePost, PostImageDeleteError } from "@/lib/post-delete";

function mockClient({
  deleted = [{ image_path: "image.webp", inline_image_paths: [] as string[] }],
  deleteError = null as Error | null,
  existing = null as { id: string } | null,
  removeError = null as Error | null,
  removed = [{ name: "image.webp" }] as { name: string }[] | null,
  listed = [] as { name: string }[],
} = {}) {
  const calls: string[][] = [];
  const client = {
    calls,
    from: () => ({
      delete: () => ({ eq: () => ({ select: async () => ({ data: deleted, error: deleteError }) }) }),
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: existing, error: null }) }) }),
    }),
    storage: {
      from: () => ({
        remove: async (paths: string[]) => {
          calls.push(paths);
          return { data: removed, error: removeError };
        },
        list: async () => ({ data: listed, error: null }),
      }),
    },
  };
  return client as unknown as SupabaseClient & { calls: string[][] };
}

describe("deletePost", () => {
  it("deletes the post before removing its actual image", async () => {
    const client = mockClient();
    await deletePost(client, { id: "post", image_path: "stale.webp", inline_image_paths: [] });
    expect(client.calls).toEqual([["image.webp"]]);
  });

  it("does not remove the image if the post could not be deleted", async () => {
    const client = mockClient({ deleted: [], existing: { id: "post" } });
    await expect(deletePost(client, { id: "post", image_path: "image.webp", inline_image_paths: [] })).rejects.toThrow();
    expect(client.calls).toEqual([]);
  });

  it("allows retrying image cleanup after a post has already been deleted", async () => {
    const post = { id: "post", image_path: "image.webp", inline_image_paths: [] };
    const failed = mockClient({ removed: null, removeError: new Error("Storage unavailable") });
    await expect(deletePost(failed, post)).rejects.toBeInstanceOf(PostImageDeleteError);
    const retry = mockClient({ deleted: [], removed: [] });
    await deletePost(retry, post);
    expect(retry.calls).toEqual([["image.webp"]]);
  });

  it("reports cleanup failure if the image still exists", async () => {
    const client = mockClient({ removed: [], listed: [{ name: "image.webp" }] });
    await expect(deletePost(client, { id: "post", image_path: "image.webp", inline_image_paths: [] })).rejects.toBeInstanceOf(
      PostImageDeleteError,
    );
  });

  it("deletes attached content images together with the cover", async () => {
    const client = mockClient({
      deleted: [{ image_path: "cover.webp", inline_image_paths: ["one.png", "two.png"] }],
      removed: [{ name: "cover.webp" }, { name: "one.png" }, { name: "two.png" }],
    });
    await deletePost(client, { id: "post", image_path: "cover.webp", inline_image_paths: ["one.png", "two.png"] });
    expect(client.calls).toEqual([["one.png", "two.png", "cover.webp"]]);
  });
});
