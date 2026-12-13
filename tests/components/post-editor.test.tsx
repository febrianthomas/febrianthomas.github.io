import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";
import type { PublishedPost } from "@/types/post";

vi.mock("@/lib/posts", () => ({
  postImageUrl: (path: string) => `https://cdn.test/${path}`,
}));

import { CoverImageDropzone } from "@/ui/components/CoverImageDropzone/CoverImageDropzone";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { PostEditor } from "@/ui/components/PostEditor/PostEditor";

describe("PostEditor, InlineImageDialog, and CoverImageDropzone", () => {
  it("initializes editor content, formats text via toolbar, and inserts inline images", async () => {
    const user = userEvent.setup();
    const onReady = vi.fn();
    const onChange = vi.fn();
    const onImage = vi.fn(() => "blob:inline-1");

    const initialPost: PublishedPost = {
      id: "p1",
      title: "T",
      description: "D",
      body: "First line\nSecond line",
      body_format: "plain",
      created_at: "2026-11-01T00:00:00Z",
      updated_at: null,
      image_path: null,
      image_alt: null,
      image_caption: null,
      tags: [],
      featured: false,
      inline_image_paths: [],
    };

    render(
      <LanguageProvider>
        <PostEditor initialPost={initialPost} onReady={onReady} onChange={onChange} onImage={onImage} disabled={false} />
      </LanguageProvider>,
    );

    await waitFor(() => {
      expect(onReady).toHaveBeenCalled();
    });
    expect(onReady.mock.calls[0][0].plainText).toContain("First line");

    const boldButton = screen.getByRole("button", { name: en.post.bold });
    await user.click(boldButton);
    expect(boldButton).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: en.post.heading }));
    expect(screen.getByRole("button", { name: en.post.heading })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: en.post.addContentImage }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const modalFileInput = dialog.querySelector('input[name="file"]') as HTMLInputElement;
    const badFile = new File(["bad"], "bad.svg", { type: "image/svg+xml" });
    await userEvent.setup({ applyAccept: false }).upload(modalFileInput, badFile);
    fireEvent.submit(dialog.querySelector("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent(en.post.imageInvalid);

    const validFile = new File(["ok"], "sketch.png", { type: "image/png" });
    await user.upload(modalFileInput, validFile);
    await user.type(screen.getByLabelText(en.post.imageAltLabel), "Sketch alt");
    await user.type(screen.getByLabelText(en.post.captionLabel), "Sketch caption");
    fireEvent.submit(dialog.querySelector("form")!);

    expect(onImage).toHaveBeenCalledWith(validFile);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(onChange).toHaveBeenCalled();
  });

  it("handles CoverImageDropzone selection, drag-and-drop validation, preview, and removal", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onError = vi.fn();
    const onRemove = vi.fn();
    const file = new File(["img"], "cover.webp", { type: "image/webp" });

    const { rerender } = render(
      <CoverImageDropzone
        pending={false}
        image={null}
        preview={null}
        existingImagePath="covers/saved.webp"
        removeImage={false}
        imageError=""
        onSelect={onSelect}
        onError={onError}
        onRemove={onRemove}
        labels={en.post}
      />,
    );

    expect(screen.getByAltText(en.post.imagePreview)).toHaveAttribute("src", "https://cdn.test/covers/saved.webp");

    const dropzone = screen.getByText(en.post.dropImage).parentElement!.parentElement!;
    fireEvent.dragEnter(dropzone, { dataTransfer: { types: ["Files"] } });
    fireEvent.drop(dropzone, { dataTransfer: { files: [file, file] } });
    expect(onSelect).toHaveBeenCalledWith(null);
    expect(onError).toHaveBeenCalledWith(en.post.imageSingle);

    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });
    expect(onSelect).toHaveBeenCalledWith(file);

    rerender(
      <CoverImageDropzone
        pending={false}
        image={file}
        preview={{ file, url: "blob:cover-1" }}
        existingImagePath={null}
        removeImage={false}
        imageError=""
        onSelect={onSelect}
        onError={onError}
        onRemove={onRemove}
        labels={en.post}
      />,
    );

    expect(screen.getByAltText(en.post.imagePreview)).toHaveAttribute("src", "blob:cover-1");
    expect(screen.getByRole("status")).toHaveTextContent("cover.webp");

    await user.click(screen.getByRole("button", { name: en.post.removeImage }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
