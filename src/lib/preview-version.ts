import { createHash } from "node:crypto";
import type { ProfileData } from "@/lib/types";

export function previewVersion(data: ProfileData): string {
  return createHash("sha1")
    .update(JSON.stringify(data))
    .digest("hex")
    .slice(0, 12);
}
