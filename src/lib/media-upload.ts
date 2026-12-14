import { resizeImage } from "@/lib/resize-image";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export type MediaFolder = "cover" | "links" | "gallery";

export async function uploadMedia(
  file: File,
  folder: MediaFolder,
): Promise<string> {
  const resized = await resizeImage(file);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.storage
    .from("media")
    .upload(path, resized, {
      upsert: false,
      contentType: "image/jpeg",
      cacheControl: "31536000",
    });

  if (error) {
    throw new Error("Failed to upload image");
  }

  return path;
}
