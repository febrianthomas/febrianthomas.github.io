import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";
import id from "@/content/id.json";

const usePathnameMock = vi.fn(() => "/");

vi.mock("next/navigation", () => ({
  usePathname: () => usePathnameMock(),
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
  default: ({ src, alt, unoptimized: _unoptimized, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) => (
    <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} {...props} />
  ),
}));

vi.mock("@/hooks/use-signed-in", () => ({
  useSignedIn: () => false,
}));

import { Header } from "@/ui/components/Header/Header";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { LanguageToggle } from "@/ui/components/LanguageToggle/LanguageToggle";
import { ThemeToggle } from "@/ui/components/ThemeToggle/ThemeToggle";

describe("ThemeToggle, LanguageProvider, and Header", () => {
  beforeEach(() => {
    usePathnameMock.mockReturnValue("/");
  });

  it("toggles dark mode class, aria-checked, and localStorage persistence", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <ThemeToggle />
      </LanguageProvider>,
    );

    const toggle = screen.getByRole("switch", { name: en.navigation.darkTheme });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("restores saved dark class on mount and switches language between EN and ID", async () => {
    document.documentElement.classList.add("dark");
    localStorage.setItem("language", "id");
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <ThemeToggle />
        <LanguageToggle />
      </LanguageProvider>,
    );

    expect(screen.getByRole("switch", { name: id.navigation.darkTheme })).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.lang).toBe("id");

    const langSwitch = screen.getByRole("switch", { name: id.navigation.changeLanguage });
    expect(langSwitch).toHaveAttribute("aria-checked", "true");

    await user.click(langSwitch);
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem("language")).toBe("en");
    expect(screen.getByRole("switch", { name: en.navigation.changeLanguage })).toHaveAttribute("aria-checked", "false");
  });

  it("marks the active route in Header navigation", () => {
    usePathnameMock.mockReturnValue("/post");
    render(
      <LanguageProvider>
        <Header />
      </LanguageProvider>,
    );

    expect(screen.getByRole("link", { name: en.navigation.post })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: en.navigation.home })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: en.navigation.about })).not.toHaveAttribute("aria-current");
  });
});
