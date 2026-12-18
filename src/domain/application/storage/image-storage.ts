export interface CreateImageUploadUrlRequest {
  ownerId: string
  contentType: string
}

export interface ImageUpload {
  key: string
  uploadUrl: string
}

export abstract class ImageStorage {
  abstract upload(ownerId: string, image: ImageFile): Promise<string>
  abstract createUploadUrl(
    request: CreateImageUploadUrlRequest,
  ): Promise<ImageUpload>
  abstract exists(key: string): Promise<boolean>
  abstract delete(key: string): Promise<void>
  abstract getPublicUrl(key: string): string
}

export interface ImageFile {
  contentType: string
  bytes: Uint8Array
}
