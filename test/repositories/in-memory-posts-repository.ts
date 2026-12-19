import type { PostsRepository } from '@/domain/application/repositories/posts-repository'
import { Post } from '@/domain/enterprise/entities/post'

export class InMemoryPostsRepository implements PostsRepository {
  private readonly posts = new Map<string, Post>()

  async findMany(userId?: string) {
    return Array.from(this.posts.values())
      .filter((post) => userId === undefined || post.userId.toString() === userId)
      .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
  }

  async updateDescription(id: string, userId: string, description: string) {
    const post = this.posts.get(id)
    if (!post || post.userId.toString() !== userId) return false
    this.posts.set(
      id,
      Post.create(
        {
          userId: post.userId,
          description,
          createdAt: post.createdAt,
          photoKey: post.photoKey,
        },
        post.id,
      ),
    )
    return true
  }

  async delete(id: string, userId: string) {
    if (this.posts.get(id)?.userId.toString() !== userId) return false
    return this.posts.delete(id)
  }

  async create(post: Post): Promise<void> {
    this.posts.set(post.id.toString(), post)
  }

  async findById(id: string): Promise<Post | null> {
    return this.posts.get(id) ?? null
  }
}
