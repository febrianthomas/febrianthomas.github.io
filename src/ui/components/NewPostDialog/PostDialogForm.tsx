"use client";

import { INPUT_FIELD_CLASS } from "@/constants/ui";
import type { PostDialogFormProps } from "@/types/post";
import { Button } from "@/ui/components/Button/Button";
import { CoverImageDropzone } from "@/ui/components/CoverImageDropzone/CoverImageDropzone";
import { LoadingIndicator } from "@/ui/components/LoadingIndicator/LoadingIndicator";
import { PostFormField } from "@/ui/components/NewPostDialog/PostFormField";
import { PostEditor } from "@/ui/components/PostEditor/PostEditor";

const fieldClass = `mt-2 px-4 py-3 text-base ${INPUT_FIELD_CLASS}`;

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
      <PostFormField id="post-title" label={t.titleLabel}>
        <input id="post-title" name="title" defaultValue={original?.title} required maxLength={120} className={fieldClass} />
      </PostFormField>
      <PostFormField id="post-description" label={t.descriptionLabel}>
        <textarea
          id="post-description"
          name="description"
          defaultValue={original?.description}
          required
          maxLength={240}
          rows={3}
          className={fieldClass}
        />
      </PostFormField>
      <PostFormField id="post-tags" label={t.tagsLabel} helpId="post-tags-help" helpText={t.tagsHelp}>
        <input
          id="post-tags"
          name="tags"
          defaultValue={original?.tags.join(", ")}
          aria-describedby="post-tags-help"
          className={fieldClass}
        />
      </PostFormField>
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
        <>
          <PostFormField
            id="post-image-alt"
            label={t.imageAltLabel}
            helpId="post-image-alt-help"
            helpText={t.imageAltHelp}
          >
            <input
              id="post-image-alt"
              name="imageAlt"
              defaultValue={original?.image_alt ?? ""}
              maxLength={300}
              aria-describedby="post-image-alt-help"
              className={fieldClass}
            />
          </PostFormField>
          <PostFormField id="post-image-caption" label={t.captionLabel}>
            <input
              id="post-image-caption"
              name="imageCaption"
              defaultValue={original?.image_caption ?? ""}
              maxLength={300}
              className={fieldClass}
            />
          </PostFormField>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending || savedWarning} className="min-h-11">
        {pending ? <LoadingIndicator label={isEditing ? t.saving : t.publishing} /> : isEditing ? t.saveChanges : t.publish}
      </Button>
    </form>
  );
}
