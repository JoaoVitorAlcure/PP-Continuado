import { Injectable } from '@nestjs/common'
import type { Post as PostRow } from '@prisma/client'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { PostsRepository } from '@/domain/application/repositories/posts-repository'
import { Post } from '@/domain/enterprise/entities/post'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaPostsRepository implements PostsRepository {
  constructor(private prisma: PrismaService) {}

  async toggleLike(postId: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      // Serialize toggles per post so the returned count matches this toggle.
      const locked = await tx.post.updateMany({
        where: { id: postId },
        data: { id: postId },
      })
      if (locked.count === 0) return null

      const pair = { postId, userId }
      const removed = await tx.postLike.deleteMany({ where: pair })
      const liked = removed.count === 0
      if (liked) await tx.postLike.create({ data: pair })
      const likesCount = await tx.postLike.count({ where: { postId } })
      return { liked, likesCount }
    })
  }

  async updateDescription(id: string, userId: string, description: string) {
    const result = await this.prisma.post.updateMany({
      where: { id, userId },
      data: { description },
    })
    return result.count === 1
  }

  async delete(id: string, userId: string) {
    const result = await this.prisma.post.deleteMany({ where: { id, userId } })
    return result.count === 1
  }

  async findById(id: string) {
    const row = await this.prisma.post.findUnique({ where: { id } })
    return row ? this.toDomain(row) : null
  }

  async findMany(userId?: string) {
    const rows = await this.prisma.post.findMany({
      where: userId === undefined ? {} : { userId },
      orderBy: { createdAt: 'desc' },
    })
    return rows.map(this.toDomain)
  }

  async findManyWithAuthor() {
    const rows = await this.prisma.post.findMany({
      include: { author: { select: { username: true, profileImage: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return rows.map((row) => ({ post: this.toDomain(row), author: row.author }))
  }

  private toDomain(row: PostRow) {
    return Post.create(
      {
        userId: new UniqueEntityID(row.userId),
        photoKey: row.photoKey,
        description: row.description,
        createdAt: row.createdAt,
      },
      new UniqueEntityID(row.id),
    )
  }

  async create(post: Post) {
    await this.prisma.post.create({
      data: {
        id: post.id.toString(),
        userId: post.userId.toString(),
        description: post.description,
        photoKey: post.photoKey,
        createdAt: post.createdAt,
      },
    })
  }
}
