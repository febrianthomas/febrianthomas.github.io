import { act, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";

const useSignedInMock = vi.fn(() => false);
const listPostPreviewsMock = vi.fn(async () => []);
const listPostsMock = vi.fn(async () => []);

vi.mock("next/font/google", () => ({
  Bagel_Fat_One: () => ({ variable: "--font-bagel-fat-one" }),
  Sniglet: () => ({ variable: "--font-sniglet" }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(
    ({ href, children, ...props }, ref) => (
      <a ref={ref} href={href} {...props}>
        {children}
      </a>
    ),
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, priority: _priority, unoptimized: _unoptimized, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean; unoptimized?: boolean }) => (
    <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} {...props} />
  ),
}));

vi.mock("@/hooks/use-signed-in", () => ({
  useSignedIn: () => useSignedInMock(),
}));

vi.mock("@/lib/posts", () => ({
  listPostPreviews: () => listPostPreviewsMock(),
  listPosts: () => listPostsMock(),
  postImageUrl: (path: string) => `https://cdn.test/${path}`,
}));

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({
    from: () => ({
      select: async () => ({ data: [], error: null }),
    }),
  }),
}));

import AboutRoute, { metadata as aboutMetadata } from "@/app/about/page";
import LoginRoute from "@/app/login/page";
import HomeRoute from "@/app/page";
import PostRoute, { metadata as postMetadata } from "@/app/post/page";
import PostViewRoute from "@/app/post/view/page";
import { Footer } from "@/ui/components/Footer/Footer";
import { HeroIllustration } from "@/ui/components/HeroIllustration/HeroIllustration";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { PageMotion } from "@/ui/components/PageMotion/PageMotion";
import { SocialPlaceholder } from "@/ui/components/SocialPlaceholder/SocialPlaceholder";
import AboutPage from "@/ui/pages/AboutPage/AboutPage";
import HeroPage from "@/ui/pages/HeroPage/HeroPage";
import PostPage from "@/ui/pages/PostPage/PostPage";

describe("Footer, HeroIllustration, pages, and route entrypoints", () => {
  beforeEach(() => {
    useSignedInMock.mockReturnValue(false);
    listPostPreviewsMock.mockResolvedValue([]);
    listPostsMock.mockResolvedValue([]);
  });

  it("renders Footer copyright year and social links", () => {
    render(
      <LanguageProvider>
        <Footer />
      </LanguageProvider>,
    );

    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", en.about.socials.instagram.url);
  });

  it("shows and auto-hides HeroIllustration greeting after 2 seconds", () => {
    vi.useFakeTimers();
    render(
      <LanguageProvider>
        <HeroIllustration />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: en.home.greetingButton }));
    expect(screen.getByRole("status")).toHaveTextContent(en.home.greeting);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    vi.useRealTimers();
  });

  it("renders HeroPage, AboutPage, SocialPlaceholder, and PostPage based on auth state", async () => {
    const { rerender } = render(
      <LanguageProvider>
        <PageMotion>
          <HeroPage />
        </PageMotion>
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: en.site.name })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: en.home.sections[0].title })).toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <AboutPage />
        <SocialPlaceholder label="Threads — link not set" title="Threads" index={1} className="bg-zinc-100">
          <span>icon</span>
        </SocialPlaceholder>
      </LanguageProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: en.about.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: en.about.software.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: en.about.tools.title })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Threads — link not set" })).toBeInTheDocument();

    rerender(
      <LanguageProvider>
        <PostPage />
      </LanguageProvider>,
    );
    expect(screen.queryByRole("button", { name: en.post.addPost })).not.toBeInTheDocument();

    useSignedInMock.mockReturnValue(true);
    rerender(
      <LanguageProvider>
        <PostPage />
      </LanguageProvider>,
    );
    expect(screen.getByRole("button", { name: en.post.addPost })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: en.post.emptyTitle })).toBeInTheDocument();
  });

  it("exports expected route metadata and Next.js route wrappers", () => {
    expect(aboutMetadata.title).toBe(`${en.navigation.about} | ${en.site.name}`);
    expect(postMetadata.title).toBe(`${en.navigation.post} | ${en.site.name}`);
    expect(HomeRoute()).toBeTruthy();
    expect(AboutRoute()).toBeTruthy();
    expect(LoginRoute()).toBeTruthy();
    expect(PostRoute()).toBeTruthy();
    expect(PostViewRoute()).toBeTruthy();
  });
});
