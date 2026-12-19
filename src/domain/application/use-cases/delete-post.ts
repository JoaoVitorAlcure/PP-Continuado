import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { PostsRepository } from '../repositories/posts-repository'
import { ImageStorage } from '../storage/image-storage'
import { ResourceNotFoundError } from './errors/resource-not-found-error'

@Injectable()
export class DeletePostUseCase {
  constructor(
    private posts: PostsRepository,
    private storage: ImageStorage,
  ) {}

  async execute({
    id,
    userId,
  }: {
    id: string
    userId: string
  }): Promise<Either<ResourceNotFoundError | NotAllowedError, null>> {
    const post = await this.posts.findById(id)
    if (!post) return left(new ResourceNotFoundError())
    if (post.userId.toString() !== userId) return left(new NotAllowedError())

    // Keep the stored key available for retry if storage is unavailable.
    await this.storage.delete(post.photoKey)
    const deleted = await this.posts.delete(id, userId)
    if (!deleted) return left(new ResourceNotFoundError())
    return right(null)
  }
}
