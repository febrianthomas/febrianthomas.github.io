"use client";

import { Trash2 } from "lucide-react";
import { COMPACT_ACTION_CLASS, ICON_BUTTON_CLASS } from "@/constants/ui";
import { deletePost, PostImageDeleteError } from "@/lib/post-delete";
import { getSupabase } from "@/lib/supabase";
import type { PostDeleteTarget } from "@/types/post";
import { ConfirmDialog } from "@/ui/components/ConfirmDialog/ConfirmDialog";
import { useLanguage } from "@/ui/components/LanguageProvider/LanguageProvider";

export function DeletePostButton({
  post,
  onDeleted,
  compact = false,
}: {
  post: PostDeleteTarget & { title: string };
  onDeleted: () => void;
  compact?: boolean;
}) {
  const { text } = useLanguage();
  const t = text.post;
  return (
    <ConfirmDialog
      title={t.deleteTitle}
      description={t.deleteDescription}
      cancelLabel={text.login.cancel}
      confirmLabel={t.deletePost}
      pendingLabel={t.deleting}
      errorMessage={(error) => (error instanceof PostImageDeleteError ? t.deleteImageError : t.deleteError)}
      onConfirm={async () => {
        await deletePost(getSupabase(), post);
        onDeleted();
      }}
      trigger={
        <button
          type="button"
          aria-label={`${t.deletePost}: ${post.title}`}
          title={t.deletePost}
          className={`${ICON_BUTTON_CLASS} text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950 ${compact ? COMPACT_ACTION_CLASS : ""}`}
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      }
    />
  );
}
