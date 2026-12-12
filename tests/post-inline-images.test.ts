// @vitest-environment node
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { prepareInlineImages } from "@/lib/post-inline-images";

function mockStorageClient(fail = false) {
  const calls: string[][] = [];
  const client = {
    calls,
    storage: {
      from: () => ({
        upload: async (path: string) => {
          calls.push(["upload", path]);
          return { error: fail ? new Error("failed") : null };
        },
        remove: async (paths: string[]) => {
          calls.push(["remove", ...paths]);
          return { data: paths.map((name) => ({ name })), error: null };
        },
        getPublicUrl: (path: string) => ({ data: { publicUrl: `https://example.test/${path}` } }),
      }),
    },
  };
  return client as unknown as SupabaseClient & { calls: string[][] };
}

const optimize = async (file: File) => file;

describe("prepareInlineImages", () => {
  it("uploads a pending image only once and saves its path in the document", async () => {
    const api = mockStorageClient();
    const file = new File(["image"], "image.png", { type: "image/png" });
    const body = JSON.stringify({
      type: "doc",
      content: [
        { type: "image", attrs: { src: "blob:one", alt: "photo" } },
        { type: "image", attrs: { src: "blob:one", alt: "photo" } },
      ],
    });
    const result = await prepareInlineImages(api, body, new Map([["blob:one", file]]), [], optimize);
    expect(api.calls).toHaveLength(1);
    expect(result.paths).toHaveLength(1);
    expect(result.uploaded).toHaveLength(1);
    expect(JSON.parse(result.body).content[0].attrs.storagePath).toBe(result.paths[0]);
  });

  it("retains only previously attached images and rejects unknown paths", async () => {
    const api = mockStorageClient();
    const body = JSON.stringify({
      type: "doc",
      content: [{ type: "image", attrs: { src: "https://example.test/a.png", storagePath: "a.png" } }],
    });
    expect((await prepareInlineImages(api, body, new Map(), ["a.png", "old.png"], optimize)).paths).toEqual(["a.png"]);
    await expect(prepareInlineImages(api, body, new Map(), [], optimize)).rejects.toThrow();
  });

  it("cleans up attempted uploads if an inline upload fails", async () => {
    const api = mockStorageClient(true);
    const file = new File(["image"], "image.png", { type: "image/png" });
    const body = JSON.stringify({ type: "doc", content: [{ type: "image", attrs: { src: "blob:one" } }] });
    await expect(prepareInlineImages(api, body, new Map([["blob:one", file]]), [], optimize)).rejects.toThrow();
    expect(api.calls.map((call) => call[0])).toEqual(["upload", "remove"]);
  });
});
