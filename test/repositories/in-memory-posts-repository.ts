import type { PostsRepository, PostWithAuthor } from '@/domain/application/repositories/posts-repository'
import { Post } from '@/domain/enterprise/entities/post'

export class InMemoryPostsRepository implements PostsRepository {
  private readonly posts = new Map<string, Post>()
  readonly authors = new Map<string, PostWithAuthor['author']>()
  private readonly likes = new Map<string, Set<string>>()

  async toggleLike(postId: string, userId: string) {
    if (!this.posts.has(postId)) return null
    const users = this.likes.get(postId) ?? new Set<string>()
    const liked = !users.delete(userId)
    if (liked) users.add(userId)
    this.likes.set(postId, users)
    return { liked, likesCount: users.size }
  }

  async findMany(userId?: string) {
    return Array.from(this.posts.values())
      .filter((post) => userId === undefined || post.userId.toString() === userId)
      .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
  }

  async findManyWithAuthor() {
    const posts = await this.findMany()
    return posts.map((post) => {
      const author = this.authors.get(post.userId.toString())
      if (!author) throw new Error('Missing post author in test fixture')
      return { post, author }
    })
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
    this.likes.delete(id)
    return this.posts.delete(id)
  }

  async create(post: Post): Promise<void> {
    this.posts.set(post.id.toString(), post)
  }

  async findById(id: string): Promise<Post | null> {
    return this.posts.get(id) ?? null
  }
}
