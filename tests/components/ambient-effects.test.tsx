import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/content/en.json";
import { BACKGROUND_SHAPE_COUNT } from "@/constants/background-shapes";

const playMock = vi.fn();
const pauseMock = vi.fn();
const unloadMock = vi.fn();
const stableSound = { unload: unloadMock };
const useSoundOptions = new Map<string, Record<string, unknown>>();
const lenisSpy = vi.fn();

vi.mock("use-sound", () => ({
  default: (src: string, options: Record<string, unknown> = {}) => {
    useSoundOptions.set(src, options);
    return [playMock, { pause: pauseMock, sound: stableSound }];
  },
}));

vi.mock("lenis/react", () => ({
  ReactLenis: (props: Record<string, unknown>) => {
    lenisSpy(props);
    return null;
  },
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, unoptimized: _unoptimized, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) => (
    <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} {...props} />
  ),
}));

import { BackgroundMusic } from "@/ui/components/BackgroundMusic/BackgroundMusic";
import { BackgroundShapes } from "@/ui/components/BackgroundShapes/BackgroundShapes";
import { ClickSound } from "@/ui/components/ClickSound/ClickSound";
import { LanguageProvider } from "@/ui/components/LanguageProvider/LanguageProvider";
import { SmoothScroll } from "@/ui/components/SmoothScroll/SmoothScroll";

describe("Ambient audio, background shapes, and smooth scroll", () => {
  beforeEach(() => {
    playMock.mockReset();
    pauseMock.mockReset();
    unloadMock.mockReset();
    useSoundOptions.clear();
    lenisSpy.mockReset();
  });

  it("toggles BackgroundMusic playback, handles autoplay unlock, and unloads on unmount", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <LanguageProvider>
        <BackgroundMusic />
      </LanguageProvider>,
    );

    const button = screen.getByRole("button", { name: en.navigation.pauseMusic });
    expect(button).toHaveAttribute("aria-pressed", "true");

    const options = useSoundOptions.get("/mp3/bg.mp3") as {
      onplayerror?: () => void;
      onplay?: () => void;
      onpause?: () => void;
    };
    options.onplayerror?.();
    fireEvent.pointerDown(button);
    expect(playMock).not.toHaveBeenCalled();

    fireEvent.pointerDown(document.body);
    expect(playMock).toHaveBeenCalledTimes(1);

    await user.click(button);
    expect(pauseMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: en.navigation.playMusic })).toHaveAttribute("aria-pressed", "false");

    options.onplay?.();
    expect(pauseMock).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole("button", { name: en.navigation.playMusic }));
    expect(playMock).toHaveBeenCalledTimes(2);

    unmount();
    expect(unloadMock).toHaveBeenCalledTimes(1);
  });

  it("plays ClickSound only for enabled elements and cleans up on unmount", () => {
    const { unmount } = render(
      <>
        <ClickSound />
        <button type="button">Enabled</button>
        <button type="button" disabled>
          Disabled
        </button>
        <div aria-disabled="true">
          <span>Nested disabled</span>
        </div>
      </>,
    );

    fireEvent.click(screen.getByText("Disabled"));
    fireEvent.click(screen.getByText("Nested disabled"));
    expect(playMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Enabled"));
    expect(playMock).toHaveBeenCalledTimes(1);

    unmount();
    expect(unloadMock).toHaveBeenCalledTimes(1);
  });

  it("renders BackgroundShapes and SmoothScroll", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      media: "",
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });

    const { container } = render(
      <>
        <SmoothScroll />
        <BackgroundShapes />
      </>,
    );

    expect(lenisSpy).toHaveBeenCalledWith(expect.objectContaining({ root: true }));
    expect(container.querySelectorAll(".background-shapes-layer > span")).toHaveLength(BACKGROUND_SHAPE_COUNT);

    fireEvent.pointerMove(window, { pointerType: "mouse", clientX: 500, clientY: 300 });
    fireEvent.blur(window);

    window.matchMedia = originalMatchMedia;
  });
});
