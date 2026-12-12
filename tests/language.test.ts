import { describe, expect, it } from "vitest";
import en from "@/content/en.json";
import id from "@/content/id.json";

function checkShape(english: unknown, indonesian: unknown, path = "text") {
  if (Array.isArray(english)) {
    expect(Array.isArray(indonesian), path).toBe(true);
    const idArray = indonesian as unknown[];
    expect(idArray.length, path).toBe(english.length);
    english.forEach((value, index) => checkShape(value, idArray[index], `${path}[${index}]`));
  } else if (english && typeof english === "object") {
    const enObj = english as Record<string, unknown>;
    const idObj = indonesian as Record<string, unknown>;
    expect(Object.keys(idObj).sort(), path).toEqual(Object.keys(enObj).sort());
    for (const key of Object.keys(enObj)) checkShape(enObj[key], idObj[key], `${path}.${key}`);
  } else {
    expect(typeof indonesian, path).toBe(typeof english);
    if (typeof english === "string" && /\.(url|image|id|imagePosition|imageFit)$/.test(path)) {
      expect(indonesian, path).toBe(english);
    }
    if (typeof english === "string" && english) {
      expect(Boolean(indonesian), path).toBe(true);
    }
  }
}

describe("language files", () => {
  it("have matching keys and preserve links and assets", () => {
    checkShape(en, id);
  });
});
