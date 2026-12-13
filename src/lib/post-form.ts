import { MAX_POST_BODY_LENGTH, MAX_POST_TAG_LENGTH, MAX_POST_TAGS, UUID_PATTERN } from "@/constants/post";
import { postImageExtension } from "@/lib/post-image";
import { hasYoutubeVideo } from "@/lib/youtube";
import type { PostFormValidationError, PostValidationInput } from "@/types/post";

export function isValidUuid(value: string | null): value is string {
  return Boolean(value && UUID_PATTERN.test(value));
}

export function parsePostTags(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

export function arePostTagsValid(tags: string[]): boolean {
  return tags.length <= MAX_POST_TAGS && tags.every((tag) => tag.length <= MAX_POST_TAG_LENGTH);
}

export function extractPostFormValues(form: FormData) {
  return {
    title: String(form.get("title") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
    imageAlt: String(form.get("imageAlt") ?? "").trim(),
    imageCaption: String(form.get("imageCaption") ?? "").trim(),
    tags: parsePostTags(String(form.get("tags") ?? "")),
    featured: form.get("featured") === "on",
  };
}

export function validatePostInput(input: PostValidationInput): PostFormValidationError | null {
  if (!arePostTagsValid(input.tags)) return "tagsInvalid";
  if (!input.title || !input.description || (!input.plainText.trim() && !hasYoutubeVideo(input.body))) {
    return "requiredFields";
  }
  if (input.checkBodyLength && input.body.length > MAX_POST_BODY_LENGTH) return "bodyTooLong";
  if (input.image && !postImageExtension(input.image)) return "imageInvalid";
  return null;
}
