import { Injectable } from '@nestjs/common'
import { Either, left, right } from '@/core/either'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { PostsRepository } from '../repositories/posts-repository'
import { ResourceNotFoundError } from './errors/resource-not-found-error'

@Injectable()
export class EditPostUseCase {
  constructor(private posts: PostsRepository) {}

  async execute({
    id,
    userId,
    description,
  }: {
    id: string
    userId: string
    description: string
  }): Promise<Either<ResourceNotFoundError | NotAllowedError, null>> {
    const post = await this.posts.findById(id)
    if (!post) return left(new ResourceNotFoundError())
    if (post.userId.toString() !== userId) return left(new NotAllowedError())

    const updated = await this.posts.updateDescription(id, userId, description)
    if (!updated) return left(new ResourceNotFoundError())
    return right(null)
  }
}
