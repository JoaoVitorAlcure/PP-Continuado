import { Injectable } from '@nestjs/common'
import { left, right } from '@/core/either'
import { PostsRepository } from '../repositories/posts-repository'
import { ResourceNotFoundError } from './errors/resource-not-found-error'

@Injectable()
export class TogglePostLikeUseCase {
  constructor(private posts: PostsRepository) {}

  async execute(postId: string, userId: string) {
    const result = await this.posts.toggleLike(postId, userId)
    return result ? right(result) : left(new ResourceNotFoundError())
  }
}
