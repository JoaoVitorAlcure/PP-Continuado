const allowedContentTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
export const maxImageSizeInBytes = 5 * 1024 * 1024;

export function isValidImage(contentType: string, sizeInBytes: number): boolean {
  return (
    allowedContentTypes.has(contentType) &&
    Number.isInteger(sizeInBytes) &&
    sizeInBytes >= 0 &&
    sizeInBytes <= maxImageSizeInBytes
  );
}
