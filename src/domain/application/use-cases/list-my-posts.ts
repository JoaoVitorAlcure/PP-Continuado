import { Injectable } from '@nestjs/common'
import { PostsRepository } from '../repositories/posts-repository'
import { ImageStorage } from '../storage/image-storage'
import { publicPost } from './list-posts'

@Injectable()
export class ListMyPostsUseCase {
  constructor(
    private posts: PostsRepository,
    private storage: ImageStorage,
  ) {}

  async execute(userId: string) {
    const posts = await this.posts.findMany(userId)
    return { posts: posts.map((post) => publicPost(post, this.storage)) }
  }
}
