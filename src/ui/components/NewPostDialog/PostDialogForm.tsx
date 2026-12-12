"use client";

import type { FormEvent } from "react";
import { INPUT_FIELD_CLASS } from "@/constants/ui";
import type text from "@/content/en.json";
import type { PublishedPost } from "@/lib/posts";
import { Button } from "@/ui/components/Button/Button";
import { CoverImageDropzone } from "@/ui/components/CoverImageDropzone/CoverImageDropzone";
import { LoadingIndicator } from "@/ui/components/LoadingIndicator/LoadingIndicator";
import { PostEditor, type PostEditorValue } from "@/ui/components/PostEditor/PostEditor";

const fieldClass = `mt-2 px-4 py-3 text-base ${INPUT_FIELD_CLASS}`;

type PostDialogFormProps = {
  isEditing: boolean;
  original: PublishedPost | null;
  pending: boolean;
  savedWarning: boolean;
  error: string;
  image: File | null;
  preview: { file: File; url: string } | null;
  removeImage: boolean;
  imageError: string;
  t: typeof text.post;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReady: (value: PostEditorValue) => void;
  onBodyChange: (value: PostEditorValue) => void;
  onAddContentImage: (file: File) => string | null;
  onSelectImage: (file: File | null) => void;
  onImageError: (message: string) => void;
  onRemoveImage: () => void;
};

export function PostDialogForm({
  isEditing,
  original,
  pending,
  savedWarning,
  error,
  image,
  preview,
  removeImage,
  imageError,
  t,
  onSubmit,
  onReady,
  onBodyChange,
  onAddContentImage,
  onSelectImage,
  onImageError,
  onRemoveImage,
}: PostDialogFormProps) {
  const hasCoverImage = Boolean(image || (original?.image_path && !removeImage));

  return (
    <form onSubmit={onSubmit} className="mt-7 space-y-5">
      <div>
        <label htmlFor="post-title" className="block text-sm">
          {t.titleLabel}
        </label>
        <input id="post-title" name="title" defaultValue={original?.title} required maxLength={120} className={fieldClass} />
      </div>
      <div>
        <label htmlFor="post-description" className="block text-sm">
          {t.descriptionLabel}
        </label>
        <textarea
          id="post-description"
          name="description"
          defaultValue={original?.description}
          required
          maxLength={240}
          rows={3}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="post-tags" className="block text-sm">
          {t.tagsLabel}
        </label>
        <input
          id="post-tags"
          name="tags"
          defaultValue={original?.tags.join(", ")}
          aria-describedby="post-tags-help"
          className={fieldClass}
        />
        <p id="post-tags-help" className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          {t.tagsHelp}
        </p>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" name="featured" defaultChecked={original?.featured} className="size-5 accent-orange-600" />
        {t.featuredLabel}
      </label>
      <div>
        <p id="post-body-label" className="block text-sm">
          {t.bodyLabel}
        </p>
        <PostEditor
          initialPost={original}
          onReady={onReady}
          onChange={onBodyChange}
          onImage={onAddContentImage}
          disabled={pending || savedWarning}
        />
        <p id="post-link-help" className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          {t.linkHelp}
        </p>
      </div>
      <CoverImageDropzone
        pending={pending}
        image={image}
        preview={preview}
        existingImagePath={original?.image_path}
        removeImage={removeImage}
        imageError={imageError}
        onSelect={onSelectImage}
        onError={onImageError}
        onRemove={onRemoveImage}
        labels={t}
      />
      {hasCoverImage && (
        <div>
          <label htmlFor="post-image-alt" className="block text-sm">
            {t.imageAltLabel}
          </label>
          <input
            id="post-image-alt"
            name="imageAlt"
            defaultValue={original?.image_alt ?? ""}
            maxLength={300}
            aria-describedby="post-image-alt-help"
            className={fieldClass}
          />
          <p id="post-image-alt-help" className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
            {t.imageAltHelp}
          </p>
        </div>
      )}
      {hasCoverImage && (
        <div>
          <label htmlFor="post-image-caption" className="block text-sm">
            {t.captionLabel}
          </label>
          <input
            id="post-image-caption"
            name="imageCaption"
            defaultValue={original?.image_caption ?? ""}
            maxLength={300}
            className={fieldClass}
          />
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending || savedWarning} className="min-h-11 rounded-xl!">
        {pending ? <LoadingIndicator label={isEditing ? t.saving : t.publishing} /> : isEditing ? t.saveChanges : t.publish}
      </Button>
    </form>
  );
}
