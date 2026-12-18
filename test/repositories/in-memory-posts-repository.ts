import type { PostsRepository } from '@/domain/application/repositories/posts-repository'
import type { Post } from '@/domain/enterprise/entities/post'

export class InMemoryPostsRepository implements PostsRepository {
  private readonly posts = new Map<string, Post>()

  async create(post: Post): Promise<void> {
    this.posts.set(post.id.toString(), post)
  }

  async findById(id: string): Promise<Post | null> {
    return this.posts.get(id) ?? null
  }
}
