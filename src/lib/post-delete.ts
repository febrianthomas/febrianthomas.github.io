import type { SupabaseClient } from "@supabase/supabase-js";
import { removeUnlinkedImages } from "@/lib/post-inline-images";
import type { PostDeleteTarget } from "@/types/post";

export class PostImageDeleteError extends Error {}

export async function deletePost(client: SupabaseClient, post: PostDeleteTarget) {
  const { data, error } = await client.from("posts").delete().eq("id", post.id).select("image_path,inline_image_paths");
  if (error || !data?.length) {
    // A lost response can mean the deletion succeeded; check before retrying cleanup.
    const result = await client.from("posts").select("id").eq("id", post.id).maybeSingle();
    if (result.error || result.data) throw error ?? result.error ?? new Error("Post was not deleted");
  }

  const deleted = data?.length ? data[0] : post;
  const paths = [...new Set<string>([...(deleted.inline_image_paths ?? []), ...(deleted.image_path ? [deleted.image_path] : [])])];
  try {
    await removeUnlinkedImages(client, paths);
  } catch {
    throw new PostImageDeleteError();
  }
}
