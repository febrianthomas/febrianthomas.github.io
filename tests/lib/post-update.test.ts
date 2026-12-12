// @vitest-environment node
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { PostUpdateUncertainError, updatePostRecord } from "@/lib/post-update";

const original = { id: "post", image_path: "old.webp", inline_image_paths: [] as string[] };
const values = {
  title: "Title",
  description: "Description",
  body: "Body",
  body_format: "plain",
  image_alt: "Alt",
  image_caption: null,
  tags: [] as string[],
  featured: false,
  inline_image_paths: [] as string[],
};

function mockClient({
  updateError = null as Error | null,
  status = 200,
  noMatch = false,
  removeError = false,
} = {}) {
  const calls: unknown[][] = [];
  const client = {
    calls,
    storage: {
      from: () => ({
        upload: async (path: string) => {
          calls.push(["upload", path]);
          return { error: null };
        },
        remove: async (paths: string[]) => {
          calls.push(["remove", ...paths]);
          return {
            data: removeError ? null : [{ name: paths[0] }],
            error: removeError ? new Error("Storage failed") : null,
          };
        },
        list: async () => ({ data: [], error: null }),
      }),
    },
    from: () => ({
      update: (input: Record<string, unknown>) => {
        calls.push(["update", input]);
        const query = {
          eq: () => query,
          is: () => query,
          select: () => ({
            maybeSingle: async () => ({
              data: updateError || noMatch ? null : { id: "post", ...input },
              error: updateError,
              status,
            }),
          }),
        };
        return query;
      },
    }),
  };
  return client as unknown as SupabaseClient & { calls: unknown[][] };
}

describe("updatePostRecord", () => {
  it("keeps the existing image when no new image is selected", async () => {
    const client = mockClient();
    const result = await updatePostRecord(client, original, values, null, false);
    expect(result.post.image_path).toBe("old.webp");
    expect(client.calls.map((call) => call[0])).toEqual(["update"]);
  });

  it("replaces the image only after the database update succeeds", async () => {
    const client = mockClient();
    const image = new File(["image"], "new.webp", { type: "image/webp" });
    const result = await updatePostRecord(client, original, values, image, false);
    expect(result.post.image_path).toMatch(/\.webp$/);
    expect(client.calls.map((call) => call[0])).toEqual(["upload", "update", "remove"]);
    expect(client.calls[2]).toEqual(["remove", "old.webp"]);
  });

  it("removes the old image when explicitly removed", async () => {
    const client = mockClient();
    const result = await updatePostRecord(client, original, values, null, true);
    expect(result.post.image_path).toBeNull();
    expect(result.post.image_alt).toBeNull();
    expect(client.calls[1]).toEqual(["remove", "old.webp"]);
  });

  it("never removes the existing image on failed updates", async () => {
    const image = new File(["image"], "new.webp", { type: "image/webp" });
    const client = mockClient({ noMatch: true });
    await expect(updatePostRecord(client, original, values, image, false)).rejects.toThrow();
    expect(client.calls[2][0]).toBe("remove");
    expect(client.calls[2][1]).not.toBe("old.webp");
  });

  it("keeps both images on uncertain updates and reports cleanup failures", async () => {
    const image = new File(["image"], "new.webp", { type: "image/webp" });
    const uncertain = mockClient({ updateError: new Error("Network"), status: 500 });
    await expect(updatePostRecord(uncertain, original, values, image, false)).rejects.toBeInstanceOf(
      PostUpdateUncertainError,
    );
    expect(uncertain.calls.map((call) => call[0])).toEqual(["upload", "update"]);

    const client = mockClient({ removeError: true });
    expect((await updatePostRecord(client, original, values, image, false)).cleanupFailed).toBe(true);
  });

  it("cleans up removed inline images after saving", async () => {
    const client = mockClient();
    await updatePostRecord(
      client,
      { ...original, inline_image_paths: ["old-inline.png", "keep.png"] },
      { ...values, inline_image_paths: ["keep.png"] },
      null,
      false,
    );
    expect(client.calls.map((call) => call[0])).toEqual(["update", "remove"]);
    expect(client.calls[1]).toEqual(["remove", "old-inline.png"]);
  });
});
