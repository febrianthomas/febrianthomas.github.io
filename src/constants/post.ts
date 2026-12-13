export const POST_IMAGES_BUCKET = "post-images";
export const MAX_POST_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_POST_BODY_LENGTH = 20000;
export const MAX_POST_TAGS = 10;
export const MAX_POST_TAG_LENGTH = 40;
export const MAX_INLINE_IMAGES = 20;

export const ACCEPTED_IMAGE_MIME_TYPES = "image/jpeg,image/png,image/webp,image/gif";

export const POST_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_POST_IMAGE_DIMENSION = 1600;
export const POST_IMAGE_WEBP_QUALITY = 0.82;
export const GIF_OPTIMIZE_COMMAND = `-O2 --lossy=60 --resize-fit ${MAX_POST_IMAGE_DIMENSION}x${MAX_POST_IMAGE_DIMENSION} input.gif -o /out/output.gif`;

export const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export const YOUTUBE_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
] as const;
export const YOUTUBE_PATH_PREFIXES = ["embed", "shorts", "live"] as const;
export const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
export const YOUTUBE_EMBED_BASE = "https://www.youtube-nocookie.com/embed";

export const SUPPORT_BUTTON_IDS = ["streamlabs", "saweria", "kofi", "trakteer"] as const;
