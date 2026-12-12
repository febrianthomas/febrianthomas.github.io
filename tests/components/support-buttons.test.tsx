import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";

const useSignedInMock = vi.fn(() => false);
const selectMock = vi.fn();
const singleMock = vi.fn();

vi.mock("@/hooks/use-signed-in", () => ({
  useSignedIn: () => useSignedInMock(),
}));

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => selectMock(),
      update: (payload: { enabled: boolean }) => ({
        eq: (_col: string, id: string) => ({
          select: () => ({
            single: () => singleMock(id, payload.enabled),
          }),
        }),
      }),
    }),
  }),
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
  default: ({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} {...props} />
  ),
}));

import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { SupportButtons } from "@/ui/components/SupportButtons/SupportButtons";

describe("SupportButtons", () => {
  beforeEach(() => {
    useSignedInMock.mockReturnValue(false);
    selectMock.mockReset();
    singleMock.mockReset();
  });

  it("shows only enabled support links to anonymous visitors", async () => {
    selectMock.mockResolvedValue({
      data: [
        { id: "streamlabs", enabled: true },
        { id: "saweria", enabled: false },
        { id: "kofi", enabled: true },
        { id: "trakteer", enabled: false },
      ],
      error: null,
    });

    render(
      <LanguageProvider>
        <SupportButtons />
      </LanguageProvider>,
    );

    expect(await screen.findByRole("link", { name: "Streamlabs" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ko-fi" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Saweria" })).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("lets signed-in owner toggle support button visibility and surfaces errors", async () => {
    useSignedInMock.mockReturnValue(true);
    selectMock.mockResolvedValue({
      data: [
        { id: "streamlabs", enabled: true },
        { id: "saweria", enabled: false },
        { id: "kofi", enabled: false },
        { id: "trakteer", enabled: false },
      ],
      error: null,
    });
    singleMock.mockResolvedValueOnce({ data: { id: "saweria", enabled: true }, error: null });
    const user = userEvent.setup();

    render(
      <LanguageProvider>
        <SupportButtons />
      </LanguageProvider>,
    );

    const saweriaSwitch = await screen.findByRole("switch", { name: /Saweria:/i });
    expect(saweriaSwitch).not.toBeChecked();

    await user.click(saweriaSwitch);
    await waitFor(() => {
      expect(saweriaSwitch).toBeChecked();
    });

    singleMock.mockResolvedValueOnce({ data: null, error: new Error("forbidden") });
    await user.click(saweriaSwitch);
    expect(await screen.findByRole("alert")).toHaveTextContent(en.about.donations.settingsError);
  });
});
