import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it } from "vitest";
import en from "@/content/en.json";
import { ImageLightbox } from "@/ui/components/ImageLightbox/ImageLightbox";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { PostContent } from "@/ui/components/PostContent/PostContent";

describe("PostContent and ImageLightbox", () => {
  it("renders markdown and fallback plain text when tiptap JSON is invalid", async () => {
    const { rerender } = render(
      <LanguageProvider>
        <PostContent body="## Heading\n\nHello **markdown**" format="markdown" />
      </LanguageProvider>,
    );

    expect(await screen.findByText(/Heading/)).toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <PostContent body="plain fallback text" format="tiptap" />
      </LanguageProvider>,
    );

    expect(await screen.findByText("plain fallback text")).toBeInTheDocument();
  });

  it("opens ImageLightboxDialog from inline tiptap image click and keyboard activation", async () => {
    const user = userEvent.setup();
    const doc = JSON.stringify({
      type: "doc",
      content: [{ type: "image", attrs: { src: "https://cdn.test/art.webp", alt: "Concept art" } }],
    });

    const { container } = render(
      <LanguageProvider>
        <PostContent body={doc} format="tiptap" />
      </LanguageProvider>,
    );

    await waitFor(() => {
      expect(container.querySelector("img")).not.toBeNull();
    });
    const inlineImg = container.querySelector("img")!;
    await user.click(inlineImg);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: en.post.closeImage }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.keyDown(inlineImg, { key: "Enter" });
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("opens and closes standalone ImageLightbox", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <ImageLightbox src="https://cdn.test/cover.webp" alt="Cover" />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole("button", { name: en.post.openImage }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: en.post.closeImage }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
