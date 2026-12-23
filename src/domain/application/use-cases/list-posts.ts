import { Injectable } from '@nestjs/common'
import type { Post } from '@/domain/enterprise/entities/post'
import { PostsRepository } from '../repositories/posts-repository'
import { ImageStorage } from '../storage/image-storage'

export function publicPost(post: Post, storage: ImageStorage) {
  return {
    id: post.id.toString(),
    userId: post.userId.toString(),
    description: post.description,
    photoUrl: storage.getPublicUrl(post.photoKey),
    createdAt: post.createdAt,
  }
}

@Injectable()
export class ListPostsUseCase {
  constructor(
    private posts: PostsRepository,
    private storage: ImageStorage,
  ) {}

  async execute() {
    const posts = await this.posts.findManyWithAuthor()
    return {
      posts: posts.map(({ post, author }) => ({
        ...publicPost(post, this.storage),
        author: {
          username: author.username,
          avatarUrl: author.profileImage ? this.storage.getPublicUrl(author.profileImage) : null,
        },
      })),
    }
  }
}
