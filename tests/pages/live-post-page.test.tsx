import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";
import type { PostSummary, PublishedPost } from "@/types/post";

const getPostMock = vi.fn();
const listPostsMock = vi.fn();
const pushMock = vi.fn();
const useSignedInMock = vi.fn(() => false);
const deletePostMock = vi.fn();

vi.mock("@/lib/posts", () => ({
  getPost: (id: string) => getPostMock(id),
  listPosts: () => listPostsMock(),
  postImageUrl: (path: string) => `https://cdn.test/${path}`,
}));

vi.mock("@/hooks/use-signed-in", () => ({
  useSignedIn: () => useSignedInMock(),
}));

vi.mock("@/lib/post-delete", () => ({
  deletePost: (...args: unknown[]) => deletePostMock(...args),
  PostImageDeleteError: class extends Error {},
}));

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({}),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { LivePostPage } from "@/ui/pages/LivePostPage/LivePostPage";

const validId = "123e4567-e89b-12d3-a456-426614174002";

const publishedPost: PublishedPost = {
  id: validId,
  title: "Middle Post",
  description: "Detailed notes",
  body: "## Subheading\n\nHello **world**",
  body_format: "markdown",
  created_at: "2026-11-02T00:00:00Z",
  updated_at: null,
  image_path: null,
  image_alt: null,
  image_caption: null,
  tags: ["animation"],
  featured: false,
  inline_image_paths: [],
};

const summaries: PostSummary[] = [
  { ...publishedPost, id: "123e4567-e89b-12d3-a456-426614174001", title: "Older Post", created_at: "2026-11-01T00:00:00Z" },
  { ...publishedPost },
  { ...publishedPost, id: "123e4567-e89b-12d3-a456-426614174003", title: "Newer Post", created_at: "2026-11-03T00:00:00Z" },
];

describe("LivePostPage", () => {
  beforeEach(() => {
    getPostMock.mockReset();
    listPostsMock.mockReset();
    pushMock.mockReset();
    deletePostMock.mockReset();
    useSignedInMock.mockReturnValue(false);
    window.history.replaceState({}, "", "/post/view/");
  });

  it("shows notFound immediately when id query parameter is missing or malformed", async () => {
    window.history.replaceState({}, "", "/post/view/?id=not-a-uuid");

    render(
      <LanguageProvider>
        <LivePostPage />
      </LanguageProvider>,
    );

    expect(await screen.findByRole("status")).toHaveTextContent(en.post.notFound);
    expect(getPostMock).not.toHaveBeenCalled();
  });

  it("renders loaded post, chronological navigation links, and redirects after owner delete", async () => {
    window.history.replaceState({}, "", `/post/view/?id=${validId}`);
    useSignedInMock.mockReturnValue(true);
    getPostMock.mockResolvedValue(publishedPost);
    listPostsMock.mockResolvedValue(summaries);
    deletePostMock.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <LivePostPage />
      </LanguageProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Middle Post" })).toBeInTheDocument();
    expect(screen.getByText("animation")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Subheading" })).toBeInTheDocument();

    expect(screen.getByRole("link", { name: `${en.post.previousPost}: Older Post` })).toHaveAttribute(
      "href",
      "/post/view/?id=123e4567-e89b-12d3-a456-426614174001",
    );
    expect(screen.getByRole("link", { name: `${en.post.nextPost}: Newer Post` })).toHaveAttribute(
      "href",
      "/post/view/?id=123e4567-e89b-12d3-a456-426614174003",
    );

    await user.click(screen.getByRole("button", { name: `${en.post.deletePost}: Middle Post` }));
    await user.click(screen.getByRole("button", { name: en.post.deletePost }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/post/");
    });
  });
});
