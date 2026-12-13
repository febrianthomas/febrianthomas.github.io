// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_POST_IMAGE_SIZE } from "@/constants/post";
import { createPostImagePath, optimizePostImage, postImageExtension } from "@/lib/post-image";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("post image utilities", () => {
  it("generates UUID paths with normalized extensions", () => {
    expect(createPostImagePath({ type: "image/jpeg" })).toMatch(/^[0-9a-f-]+\.jpg$/);
    expect(createPostImagePath({ type: "image/webp" })).toMatch(/^[0-9a-f-]+\.webp$/);
  });

  it("accepts supported formats up to 5 MiB", () => {
    for (const [type, extension] of [
      ["image/jpeg", "jpg"],
      ["image/png", "png"],
      ["image/webp", "webp"],
      ["image/gif", "gif"],
    ]) {
      expect(postImageExtension({ type, size: MAX_POST_IMAGE_SIZE })).toBe(extension);
    }
  });

  it("rejects unsupported, empty, and oversized files", () => {
    expect(postImageExtension({ type: "image/svg+xml", size: 100 })).toBeNull();
    expect(postImageExtension({ type: "image/png", size: 0 })).toBeNull();
    expect(postImageExtension({ type: "image/png", size: MAX_POST_IMAGE_SIZE + 1 })).toBeNull();
  });

  it("resizes large static images and uploads smaller WebP files", async () => {
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: () => {} }),
      toBlob: (callback: (blob: Blob | null) => void) => callback(new Blob([new Uint8Array(100)], { type: "image/webp" })),
    };

    vi.stubGlobal(
      "Image",
      class {
        naturalWidth = 3200;
        naturalHeight = 2400;
        onload = () => {};
        set src(_value: string) {
          queueMicrotask(() => this.onload());
        }
      },
    );
    vi.stubGlobal("document", { createElement: () => canvas });
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    const original = new File([new Uint8Array(1000)], "photo.jpg", { type: "image/jpeg" });
    const optimized = await optimizePostImage(original);
    expect(optimized.type).toBe("image/webp");
    expect(optimized.size).toBe(100);
    expect(postImageExtension(optimized)).toBe("webp");
    expect([canvas.width, canvas.height]).toEqual([1600, 1200]);
    expect(revoke).toHaveBeenCalledTimes(1);

    canvas.toBlob = (callback) => callback(new Blob([new Uint8Array(2000)], { type: "image/webp" }));
    expect(await optimizePostImage(original)).toBe(original);
  });

  it("compresses GIFs via gifsicle when smaller and keeps original otherwise", async () => {
    let outputBytes = new Uint8Array(10);
    let lastCommand: string[] | null = null;
    vi.stubGlobal("Element", class {});
    vi.stubGlobal(
      "Worker",
      class {
        onmessage: ((event: { data: { name: string; file: Uint8Array }[] }) => void) | null = null;
        onerror: (() => void) | null = null;
        terminate() {}
        postMessage(payload: { command: string[] }) {
          lastCommand = payload.command;
          queueMicrotask(() => this.onmessage?.({ data: [{ name: "output.gif", file: outputBytes }] }));
        }
      },
    );

    const gif = new File([new Uint8Array(30)], "animated.gif", { type: "image/gif" });
    const optimized = await optimizePostImage(gif);
    expect(optimized.type).toBe("image/gif");
    expect(optimized.size).toBe(10);
    expect(postImageExtension(optimized)).toBe("gif");
    expect(lastCommand).toEqual(["-O2 --lossy=60 --resize-fit 1600x1600 input.gif -o /out/output.gif"]);

    outputBytes = new Uint8Array(40);
    expect(await optimizePostImage(gif)).toBe(gif);
  });

  it("keeps original frames for animated PNG, animated WebP, and fallback GIF files", async () => {
    const gif = new File([new Uint8Array(30)], "animated.gif", { type: "image/gif" });
    const pngBytes = new Uint8Array(20);
    pngBytes.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
    pngBytes.set([97, 99, 84, 76], 12); // acTL chunk
    const png = new File([pngBytes], "animated.png", { type: "image/png" });
    const webpBytes = new Uint8Array(21);
    webpBytes.set([82, 73, 70, 70], 0); // RIFF
    webpBytes.set([87, 69, 66, 80, 86, 80, 56, 88], 8); // WEBP VP8X
    webpBytes[20] = 2;
    const webp = new File([webpBytes], "animated.webp", { type: "image/webp" });

    for (const image of [gif, png, webp]) {
      expect(await optimizePostImage(image)).toBe(image);
    }
  });
});
