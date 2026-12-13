import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";
import type { PostSummary } from "@/types/post";

const listPostsMock = vi.fn();
const useSignedInMock = vi.fn(() => false);
const deletePostMock = vi.fn();

vi.mock("@/lib/posts", () => ({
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
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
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

import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { LivePosts } from "@/ui/components/LivePosts/LivePosts";

const samplePosts: PostSummary[] = [
  {
    id: "p1",
    title: "Dragon Sketch",
    description: "Character concept art",
    image_path: null,
    image_alt: null,
    created_at: "2026-11-01T00:00:00Z",
    tags: ["art", "sketch"],
    featured: true,
    body: JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Charcoal lines" }] }] }),
    body_format: "tiptap",
    inline_image_paths: [],
  },
  {
    id: "p2",
    title: "Coffee Notes",
    description: "Morning brew log",
    image_path: null,
    image_alt: null,
    created_at: "2026-11-02T00:00:00Z",
    tags: ["life"],
    featured: false,
    body: "Pour-over recipe",
    body_format: "plain",
    inline_image_paths: [],
  },
];

describe("LivePosts", () => {
  beforeEach(() => {
    listPostsMock.mockReset();
    useSignedInMock.mockReturnValue(false);
    deletePostMock.mockReset();
  });

  it("shows empty state when no posts exist", async () => {
    listPostsMock.mockResolvedValue([]);

    render(
      <LanguageProvider>
        <LivePosts />
      </LanguageProvider>,
    );

    expect(await screen.findByRole("heading", { name: en.post.emptyTitle })).toBeInTheDocument();
  });

  it("filters posts by search query and topic tag and shows no-results message", async () => {
    listPostsMock.mockResolvedValue(samplePosts);
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <LivePosts />
      </LanguageProvider>,
    );

    expect(await screen.findByText("Dragon Sketch")).toBeInTheDocument();
    expect(screen.getByText("Coffee Notes")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(en.post.filterTags), "life");
    expect(screen.queryByText("Dragon Sketch")).not.toBeInTheDocument();
    expect(screen.getByText("Coffee Notes")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(en.post.filterTags), "");
    await user.type(screen.getByLabelText(en.post.search), "charcoal");
    expect(screen.getByText("Dragon Sketch")).toBeInTheDocument();
    expect(screen.queryByText("Coffee Notes")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(en.post.search));
    await user.type(screen.getByLabelText(en.post.search), "nonexistent");
    expect(screen.getByRole("status")).toHaveTextContent(en.post.noSearchResults);
  });

  it("shows owner delete button when signed in and removes post on confirmation", async () => {
    useSignedInMock.mockReturnValue(true);
    listPostsMock.mockResolvedValue(samplePosts);
    deletePostMock.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <LivePosts />
      </LanguageProvider>,
    );

    expect(await screen.findByText("Dragon Sketch")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: `${en.post.deletePost}: Dragon Sketch` }));
    await user.click(screen.getByRole("button", { name: en.post.deletePost }));

    await waitFor(() => {
      expect(deletePostMock).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByText("Dragon Sketch")).not.toBeInTheDocument();
    expect(screen.getByText("Coffee Notes")).toBeInTheDocument();
  });
});
