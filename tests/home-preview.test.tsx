import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";

const listPostPreviewsMock = vi.fn();

vi.mock("@/lib/posts", () => ({
  listPostPreviews: () => listPostPreviewsMock(),
  postImageUrl: (path: string) => `https://cdn.test/${path}`,
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} {...props} />
  ),
}));

import { HomePreview } from "@/ui/components/HomePreview/HomePreview";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";

describe("HomePreview", () => {
  beforeEach(() => {
    listPostPreviewsMock.mockReset();
  });

  it("shows loading state then renders preview cards linking to post view pages", async () => {
    listPostPreviewsMock.mockResolvedValue([
      { id: "uuid-1", title: "First Post", description: "Intro notes", image_path: "first.webp" },
      { id: "uuid-2", title: "Second Post", description: "Sketchbook", image_path: null },
    ]);

    render(
      <LanguageProvider>
        <HomePreview />
      </LanguageProvider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(en.post.loading);

    expect(await screen.findByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /First Post/i })).toHaveAttribute("href", "/post/view/?id=uuid-1");
    expect(screen.getByRole("link", { name: /Second Post/i })).toHaveAttribute("href", "/post/view/?id=uuid-2");
  });

  it("renders empty description when no posts exist", async () => {
    listPostPreviewsMock.mockResolvedValue([]);

    render(
      <LanguageProvider>
        <HomePreview />
      </LanguageProvider>,
    );

    expect(await screen.findByText(en.post.emptyDescription)).toBeInTheDocument();
  });

  it("renders error message when preview loading fails", async () => {
    listPostPreviewsMock.mockRejectedValue(new Error("network"));

    render(
      <LanguageProvider>
        <HomePreview />
      </LanguageProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(en.post.loadError);
    });
  });
});
