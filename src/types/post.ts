import type { FormEvent } from "react";
import type en from "@/content/en.json";

export type PostBodyFormat = "plain" | "markdown" | "tiptap";

export type PublishedPost = {
  id: string;
  title: string;
  description: string;
  body: string;
  body_format: PostBodyFormat;
  created_at: string;
  image_path: string | null;
  image_alt: string | null;
  image_caption: string | null;
  tags: string[];
  featured: boolean;
  updated_at: string | null;
  inline_image_paths: string[];
};

export type PostSummary = Pick<
  PublishedPost,
  | "id"
  | "title"
  | "description"
  | "image_path"
  | "image_alt"
  | "created_at"
  | "tags"
  | "featured"
  | "body"
  | "body_format"
  | "inline_image_paths"
>;

export type PostPreview = Pick<PublishedPost, "id" | "title" | "description" | "image_path">;

export type PostDetails = Pick<
  PublishedPost,
  | "title"
  | "description"
  | "body"
  | "body_format"
  | "image_alt"
  | "image_caption"
  | "tags"
  | "featured"
  | "inline_image_paths"
>;

export type PostCreateInput = Pick<
  PublishedPost,
  "title" | "description" | "body" | "tags" | "featured" | "image_caption" | "inline_image_paths"
>;

export type PostDeleteTarget = Pick<PublishedPost, "id" | "image_path" | "inline_image_paths">;

export type PostUpdateOriginal = Pick<PublishedPost, "id" | "image_path" | "inline_image_paths">;

export type PostUpdateInput = Omit<PostDetails, "body_format"> & { body_format: string };

export type PostEditorValue = {
  document: string;
  plainText: string;
};

export type PostImagePreview = {
  file: File;
  url: string;
};

export type PostFormValidationError = "tagsInvalid" | "requiredFields" | "bodyTooLong" | "imageInvalid";

export type PostValidationInput = {
  title: string;
  description: string;
  body: string;
  plainText: string;
  tags: string[];
  checkBodyLength: boolean;
  image: File | null;
};

export type TipTapImageNode = {
  type?: string;
  attrs?: {
    src?: string;
    storagePath?: string | null;
    [key: string]: unknown;
  };
  content?: TipTapImageNode[];
};

export type PostText = typeof en.post;

export type UsePostDialogOptions = {
  postId?: string;
  onSaved?: (post: PublishedPost) => void;
  t: PostText;
};

export type PostDialogFormProps = {
  isEditing: boolean;
  original: PublishedPost | null;
  pending: boolean;
  savedWarning: boolean;
  error: string;
  image: File | null;
  preview: PostImagePreview | null;
  removeImage: boolean;
  imageError: string;
  t: PostText;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReady: (value: PostEditorValue) => void;
  onBodyChange: (value: PostEditorValue) => void;
  onAddContentImage: (file: File) => string | null;
  onSelectImage: (file: File | null) => void;
  onImageError: (message: string) => void;
  onRemoveImage: () => void;
};
