"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Plus, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { usePostDialog } from "@/hooks/use-post-dialog";
import type { PublishedPost } from "@/lib/posts";
import { Button } from "@/ui/components/Button/Button";
import { useLanguage } from "@/ui/components/LanguageProvider/LanguageProvider";
import { PostDialogForm } from "@/ui/components/NewPostDialog/PostDialogForm";

export function NewPostDialog({
  postId,
  postTitle,
  onSaved,
  compact = false,
}: {
  postId?: string;
  postTitle?: string;
  onSaved?: (post: PublishedPost) => void;
  compact?: boolean;
} = {}) {
  const { text } = useLanguage();
  const t = text.post;
  const reducedMotion = useReducedMotion();
  const dialog = usePostDialog({ postId, onSaved, t });

  return (
    <Dialog.Root open={dialog.open} onOpenChange={dialog.handleOpenChange}>
      <Dialog.Trigger asChild>
        {postId ? (
          <button
            type="button"
            aria-label={`${t.editPost}: ${postTitle ?? ""}`}
            title={t.editPost}
            className={`flex size-11 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-zinc-200 dark:hover:bg-zinc-800 ${
              compact ? "bg-white shadow-sm dark:bg-zinc-900" : ""
            }`}
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
        ) : (
          <Button className="min-h-11 gap-2 rounded-xl!">
            <Plus size={18} aria-hidden="true" />
            {t.addPost}
          </Button>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-zinc-950/50" />
        <div className="pointer-events-none fixed inset-0 z-70 flex items-center justify-center p-4 sm:p-6">
          <Dialog.Content
            asChild
            onEscapeKeyDown={(event) => {
              if (dialog.pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (dialog.pending) event.preventDefault();
            }}
          >
            <motion.div
              data-lenis-prevent
              initial={reducedMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="surface-shadow pointer-events-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 text-zinc-950 focus:outline-hidden sm:p-8 dark:bg-zinc-900 dark:text-zinc-50"
            >
              <div className="flex items-start justify-between gap-4">
                <Dialog.Title className="text-4xl font-bold">{postId ? t.editTitle : t.createTitle}</Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    disabled={dialog.pending}
                    aria-label={t.close}
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 dark:hover:bg-zinc-800"
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
              <Dialog.Description className="mt-3 text-lg leading-7 text-zinc-600 dark:text-zinc-300">
                {postId ? t.editDescription : t.createDescription}
              </Dialog.Description>
              {postId && !dialog.original ? (
                <p role="status" className="mt-7">
                  {dialog.loadingPost ? t.loading : dialog.error}
                </p>
              ) : (
                <PostDialogForm
                  isEditing={Boolean(postId)}
                  original={dialog.original}
                  pending={dialog.pending}
                  savedWarning={dialog.savedWarning}
                  error={dialog.error}
                  image={dialog.image}
                  preview={dialog.preview}
                  removeImage={dialog.removeImage}
                  imageError={dialog.imageError}
                  t={t}
                  onSubmit={dialog.handleSubmit}
                  onReady={dialog.setContent}
                  onBodyChange={dialog.handleBodyChange}
                  onAddContentImage={dialog.addContentImage}
                  onSelectImage={dialog.selectImage}
                  onImageError={dialog.setImageError}
                  onRemoveImage={dialog.handleRemoveImage}
                />
              )}
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
