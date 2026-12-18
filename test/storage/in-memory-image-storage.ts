import { randomUUID } from 'node:crypto'

import {
  type CreateImageUploadUrlRequest,
  type ImageUpload,
  ImageStorage,
} from '@/domain/application/storage/image-storage'

export class InMemoryImageStorage implements ImageStorage {
  items = new Set<string>()

  async upload(ownerId: string): Promise<string> {
    const key = `${ownerId}/${randomUUID()}`
    this.items.add(key)
    return key
  }

  async createUploadUrl({
    ownerId,
    contentType,
  }: CreateImageUploadUrlRequest): Promise<ImageUpload> {
    const key = `${ownerId}/${randomUUID()}`

    return {
      key,
      uploadUrl: `https://upload.test/${key}?contentType=${encodeURIComponent(contentType)}`,
    }
  }

  async exists(key: string): Promise<boolean> {
    return this.items.has(key)
  }

  async delete(key: string): Promise<void> {
    this.items.delete(key)
  }

  getPublicUrl(key: string): string {
    return `https://images.test/${key}`
  }

  completeUpload(key: string) {
    this.items.add(key)
  }
}
