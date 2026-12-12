// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const getSupabaseMock = vi.fn();
const optimizePostImageMock = vi.fn(async (file: File) => file);
const updatePostRecordMock = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabase: getSupabaseMock,
}));

vi.mock("@/lib/post-image", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/post-image")>();
  return {
    ...actual,
    optimizePostImage: optimizePostImageMock,
  };
});

vi.mock("@/lib/post-update", () => ({
  updatePostRecord: updatePostRecordMock,
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe("posts repository module", () => {
  it("lists 3 post previews ordered featured-first then newest-first", async () => {
    const previewRows = [{ id: "1", title: "Hello", description: "Desc", image_path: null }];
    const limit = vi.fn(async () => ({ data: previewRows, error: null }));
    const order3 = vi.fn(() => ({ limit }));
    const order2 = vi.fn(() => ({ order: order3 }));
    const order1 = vi.fn(() => ({ order: order2 }));
    const select = vi.fn(() => ({ order: order1 }));
    getSupabaseMock.mockReturnValue({ from: vi.fn(() => ({ select })) });

    const { listPostPreviews } = await import("@/lib/posts");
    expect(await listPostPreviews()).toEqual(previewRows);
    expect(limit).toHaveBeenCalledWith(3);
  });

  it("throws when listPosts or getPost fails", async () => {
    const order3 = vi.fn(async () => ({ data: null, error: new Error("db fail") }));
    const order2 = vi.fn(() => ({ order: order3 }));
    const order1 = vi.fn(() => ({ order: order2 }));
    const maybeSingle = vi.fn(async () => ({ data: null, error: new Error("not reachable") }));
    const eq = vi.fn(() => ({ maybeSingle }));
    getSupabaseMock.mockReturnValue({
      from: vi.fn(() => ({
        select: vi.fn(() => ({ order: order1, eq })),
      })),
    });

    const { getPost, listPosts } = await import("@/lib/posts");
    await expect(listPosts()).rejects.toThrow("db fail");
    await expect(getPost("id-1")).rejects.toThrow("not reachable");
  });

  it("creates a post without a cover image", async () => {
    const insertCalls: unknown[] = [];
    const single = vi.fn(async () => ({ data: { id: "new-id" }, error: null, status: 201 }));
    const select = vi.fn(() => ({ single }));
    const insert = vi.fn((payload: unknown) => {
      insertCalls.push(payload);
      return { select };
    });
    getSupabaseMock.mockReturnValue({ from: vi.fn(() => ({ insert })) });

    const { createPost } = await import("@/lib/posts");
    const id = await createPost({
      title: "My Post",
      description: "Summary",
      body: '{"type":"doc"}',
      tags: ["art"],
      featured: true,
      image_caption: "Ignored without image",
      inline_image_paths: [],
    });

    expect(id).toBe("new-id");
    expect(insertCalls[0]).toMatchObject({
      title: "My Post",
      body_format: "tiptap",
      image_path: null,
      image_caption: null,
      image_alt: null,
    });
  });

  it("uploads cover image, cleans it up on 4xx insert rejection, and throws uncertain on storage/network errors", async () => {
    const remove = vi.fn(async () => ({ data: [{ name: "cover.png" }], error: null }));
    const upload = vi.fn(async () => ({ error: null }));
    const single = vi.fn(async () => ({ data: null, error: new Error("validation"), status: 400 }));
    const select = vi.fn(() => ({ single }));
    const insert = vi.fn(() => ({ select }));

    getSupabaseMock.mockReturnValue({
      from: vi.fn(() => ({ insert })),
      storage: { from: vi.fn(() => ({ upload, remove })) },
    });

    const { createPost, PostImageUncertainError } = await import("@/lib/posts");
    const image = new File(["img"], "cover.png", { type: "image/png" });

    await expect(
      createPost(
        { title: "T", description: "D", body: "{}", tags: [], featured: false, image_caption: "Cap", inline_image_paths: [] },
        image,
        "Alt",
      ),
    ).rejects.toThrow("validation");
    expect(upload).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(1);

    upload.mockResolvedValueOnce({ error: new Error("upload lost") as never });
    await expect(
      createPost(
        { title: "T", description: "D", body: "{}", tags: [], featured: false, image_caption: null, inline_image_paths: [] },
        image,
      ),
    ).rejects.toBeInstanceOf(PostImageUncertainError);
  });

  it("lists posts and gets a single post by id", async () => {
    const postRows = [{ id: "1", title: "Hello", description: "Desc" }];
    const order3 = vi.fn(async () => ({ data: postRows, error: null }));
    const order2 = vi.fn(() => ({ order: order3 }));
    const order1 = vi.fn(() => ({ order: order2 }));
    const maybeSingle = vi.fn(async () => ({ data: postRows[0], error: null }));
    const eq = vi.fn(() => ({ maybeSingle }));
    getSupabaseMock.mockReturnValue({
      from: vi.fn(() => ({
        select: vi.fn(() => ({ order: order1, eq })),
      })),
    });

    const { getPost, listPosts } = await import("@/lib/posts");
    expect(await listPosts()).toEqual(postRows);
    expect(await getPost("1")).toEqual(postRows[0]);
  });

  it("updates a post and rejects invalid cover images", async () => {
    const original = {
      id: "1",
      title: "Old",
      description: "Desc",
      body: "{}",
      body_format: "tiptap" as const,
      created_at: "2026-11-01T00:00:00Z",
      image_path: null,
      image_alt: null,
      image_caption: null,
      tags: [],
      featured: false,
      updated_at: null,
      inline_image_paths: [],
    };
    const updated = { ...original, title: "New" };
    updatePostRecordMock.mockResolvedValue({ post: updated, cleanupFailed: false });
    getSupabaseMock.mockReturnValue({ from: vi.fn() });

    const { updatePost } = await import("@/lib/posts");
    const badFile = new File(["bad"], "icon.svg", { type: "image/svg+xml" });
    await expect(
      updatePost(
        original,
        {
          title: "New",
          description: "Desc",
          body: "{}",
          body_format: "tiptap",
          image_alt: null,
          image_caption: null,
          tags: [],
          featured: false,
          inline_image_paths: [],
        },
        badFile,
        false,
      ),
    ).rejects.toThrow("Invalid image");

    const goodFile = new File(["ok"], "pic.png", { type: "image/png" });
    const result = await updatePost(
      original,
      {
        title: "New",
        description: "Desc",
        body: "{}",
        body_format: "tiptap",
        image_alt: null,
        image_caption: null,
        tags: [],
        featured: false,
        inline_image_paths: [],
      },
      goodFile,
      false,
    );
    expect(optimizePostImageMock).toHaveBeenCalledWith(goodFile);
    expect(result).toEqual({ post: updated, cleanupFailed: false });
  });

  it("throws uncertain error when insert fails with 5xx or throws while image was uploaded", async () => {
    const upload = vi.fn(async () => ({ error: null }));
    const single = vi.fn(async () => ({ data: null, error: new Error("server"), status: 500 }));
    const select = vi.fn(() => ({ single }));
    const insert = vi.fn(() => ({ select }));

    getSupabaseMock.mockReturnValue({
      from: vi.fn(() => ({ insert })),
      storage: { from: vi.fn(() => ({ upload })) },
    });

    const { createPost, PostImageUncertainError } = await import("@/lib/posts");
    const image = new File(["img"], "cover.png", { type: "image/png" });

    await expect(
      createPost(
        { title: "T", description: "D", body: "{}", tags: [], featured: false, image_caption: null, inline_image_paths: [] },
        image,
      ),
    ).rejects.toBeInstanceOf(PostImageUncertainError);

    single.mockRejectedValueOnce(new Error("network drop"));
    await expect(
      createPost(
        { title: "T", description: "D", body: "{}", tags: [], featured: false, image_caption: null, inline_image_paths: [] },
        image,
      ),
    ).rejects.toBeInstanceOf(PostImageUncertainError);
  });

  it("resolves public post image URLs", async () => {
    getSupabaseMock.mockReturnValue({
      storage: { from: vi.fn(() => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn.test/${p}` } }) })) },
    });
    const { postImageUrl } = await import("@/lib/posts");
    expect(postImageUrl("abc.webp")).toBe("https://cdn.test/abc.webp");
  });
});
