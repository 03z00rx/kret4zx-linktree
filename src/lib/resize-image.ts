function toJpgName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").trim() || "image";
  return `${base}.jpg`;
}

export async function resizeImage(
  file: File,
  maxSide = 1600,
  quality = 0.85,
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File is not an image");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Unable to decode image");
  }

  try {
    const { width, height } = bitmap;
    if (width <= 0 || height <= 0) {
      throw new Error("Invalid image dimensions");
    }

    const longest = Math.max(width, height);
    const isJpeg = file.type === "image/jpeg" || file.type === "image/jpg";
    if (longest <= maxSide && isJpeg) {
      return file;
    }

    const scale = longest > maxSide ? maxSide / longest : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", quality);
    });

    if (!blob) {
      throw new Error("Failed to export JPEG");
    }

    return new File([blob], toJpgName(file.name), {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
