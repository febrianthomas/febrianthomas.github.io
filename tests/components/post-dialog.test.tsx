import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";
import type { PublishedPost } from "@/types/post";

const pushMock = vi.fn();
const createPostMock = vi.fn();
const getPostMock = vi.fn();
const updatePostMock = vi.fn();
const prepareInlineImagesMock = vi.fn();
const removeUnlinkedImagesMock = vi.fn();
const optimizePostImageMock = vi.fn(async (file: File) => file);

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
}));

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({}),
}));

vi.mock("@/lib/posts", () => ({
  createPost: (...args: unknown[]) => createPostMock(...args),
  getPost: (id: string) => getPostMock(id),
  updatePost: (...args: unknown[]) => updatePostMock(...args),
  postImageUrl: (path: string) => `https://cdn.test/${path}`,
  PostImageUncertainError: class PostImageUncertainError extends Error {},
}));

vi.mock("@/lib/post-update", () => ({
  PostUpdateUncertainError: class PostUpdateUncertainError extends Error {},
}));

vi.mock("@/lib/post-image", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/post-image")>();
  return {
    ...actual,
    optimizePostImage: (file: File) => optimizePostImageMock(file),
  };
});

vi.mock("@/lib/post-inline-images", () => ({
  InlineImageLimitError: class InlineImageLimitError extends Error {},
  InlineImageCleanupError: class InlineImageCleanupError extends Error {},
  prepareInlineImages: (...args: unknown[]) => prepareInlineImagesMock(...args),
  removeUnlinkedImages: (...args: unknown[]) => removeUnlinkedImagesMock(...args),
}));

vi.mock("@/ui/components/PostEditor/PostEditor", () => ({
  PostEditor: ({
    initialPost,
    onReady,
    onChange,
    onImage,
    disabled,
  }: {
    initialPost?: PublishedPost | null;
    onReady?: (value: { document: string; plainText: string }) => void;
    onChange: (value: { document: string; plainText: string }) => void;
    onImage: (file: File) => string | null;
    disabled: boolean;
  }) => {
    React.useEffect(() => {
      onReady?.(
        initialPost
          ? { document: initialPost.body, plainText: "Initial text" }
          : { document: "", plainText: "" },
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialPost?.id]);

    return (
      <div>
        <textarea
          aria-label={en.post.bodyLabel}
          disabled={disabled}
          defaultValue={initialPost ? "Initial text" : ""}
          onChange={(event) =>
            onChange({
              document: JSON.stringify({
                type: "doc",
                content: [{ type: "paragraph", content: [{ type: "text", text: event.target.value }] }],
              }),
              plainText: event.target.value,
            })
          }
        />
        <button
          type="button"
          onClick={() => onImage(new File(["img"], "inline.png", { type: "image/png" }))}
        >
          {en.post.addContentImage}
        </button>
        <button
          type="button"
          onClick={() => onImage(new File(["bad"], "bad.svg", { type: "image/svg+xml" }))}
        >
          Invalid inline
        </button>
      </div>
    );
  },
}));

import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { NewPostDialog } from "@/ui/components/NewPostDialog/NewPostDialog";

const existingPost: PublishedPost = {
  id: "post-1",
  title: "Existing Title",
  description: "Existing summary",
  body: JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Existing body" }] }] }),
  body_format: "tiptap",
  created_at: "2026-11-01T00:00:00Z",
  updated_at: null,
  image_path: "covers/old.webp",
  image_alt: "Old alt",
  image_caption: "Old caption",
  tags: ["art"],
  featured: true,
  inline_image_paths: ["inline/old.webp"],
};

describe("NewPostDialog and usePostDialog", () => {
  beforeEach(() => {
    pushMock.mockReset();
    createPostMock.mockReset();
    getPostMock.mockReset();
    updatePostMock.mockReset();
    prepareInlineImagesMock.mockReset();
    removeUnlinkedImagesMock.mockReset();
    optimizePostImageMock.mockClear();
  });

  it("validates fields, cleans up uploaded inline images on publish error, and navigates on create", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <NewPostDialog />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole("button", { name: en.post.addPost }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.type(screen.getByLabelText(en.post.titleLabel), "New Post");
    await user.type(screen.getByLabelText(en.post.descriptionLabel), "Short desc");
    await user.click(screen.getByRole("button", { name: en.post.publish }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.requiredFields);

    await user.click(screen.getByRole("button", { name: "Invalid inline" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.imageInvalid);

    await user.click(screen.getByRole("button", { name: en.post.addContentImage }));
    await user.type(screen.getByLabelText(en.post.bodyLabel), "Body content");

    const fileInput = screen.getByLabelText(en.post.imageLabel) as HTMLInputElement;
    const coverFile = new File(["cover"], "cover.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [coverFile] } });
    expect(screen.getByLabelText(en.post.imageAltLabel)).toBeInTheDocument();

    prepareInlineImagesMock.mockResolvedValueOnce({
      body: JSON.stringify({ type: "doc" }),
      paths: ["inline/new.webp"],
      uploaded: ["inline/new.webp"],
    });
    createPostMock.mockRejectedValueOnce(new Error("publish failed"));
    removeUnlinkedImagesMock.mockResolvedValueOnce(undefined);

    await user.click(screen.getByRole("button", { name: en.post.publish }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.publishError);
    expect(removeUnlinkedImagesMock).toHaveBeenCalledWith({}, ["inline/new.webp"]);

    prepareInlineImagesMock.mockResolvedValueOnce({
      body: JSON.stringify({ type: "doc" }),
      paths: ["inline/new.webp"],
      uploaded: ["inline/new.webp"],
    });
    createPostMock.mockRejectedValueOnce(new Error("publish failed"));
    removeUnlinkedImagesMock.mockRejectedValueOnce(new Error("cleanup failed"));

    await user.click(screen.getByRole("button", { name: en.post.publish }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.imageCleanupUncertain);

    prepareInlineImagesMock.mockResolvedValueOnce({
      body: JSON.stringify({ type: "doc" }),
      paths: ["inline/new.webp"],
      uploaded: [],
    });
    createPostMock.mockResolvedValueOnce("created-42");

    await user.click(screen.getByRole("button", { name: en.post.publish }));
    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/post/view/?id=created-42");
    });
  });

  it("handles missing or failing post load and edits existing post with image removal and cleanup warning", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();

    getPostMock.mockResolvedValueOnce(null);
    const { rerender } = render(
      <LanguageProvider>
        <NewPostDialog postId="post-1" postTitle="Existing Title" onSaved={onSaved} />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole("button", { name: `${en.post.editPost}: Existing Title` }));
    expect(await screen.findByRole("status")).toHaveTextContent(en.post.notFound);
    await user.click(screen.getByRole("button", { name: en.post.close }));

    getPostMock.mockResolvedValueOnce(existingPost);
    rerender(
      <LanguageProvider>
        <NewPostDialog postId="post-1" postTitle="Existing Title" onSaved={onSaved} />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole("button", { name: `${en.post.editPost}: Existing Title` }));
    expect(await screen.findByDisplayValue("Existing Title")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: en.post.removeImage }));
    expect(screen.queryByLabelText(en.post.imageAltLabel)).not.toBeInTheDocument();

    const updatedPost = { ...existingPost, title: "Updated Title", image_path: null };
    updatePostMock.mockResolvedValueOnce({ post: updatedPost, cleanupFailed: true });

    await user.clear(screen.getByLabelText(en.post.titleLabel));
    await user.type(screen.getByLabelText(en.post.titleLabel), "Updated Title");
    await user.click(screen.getByRole("button", { name: en.post.saveChanges }));

    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.editImageCleanupError);
    expect(onSaved).toHaveBeenCalledWith(updatedPost);
    expect(screen.getByRole("button", { name: en.post.saveChanges })).toBeDisabled();
  });
});
