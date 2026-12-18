import { Injectable } from '@nestjs/common'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { PostsRepository } from '@/domain/application/repositories/posts-repository'
import { Post } from '@/domain/enterprise/entities/post'
import { PrismaService } from '../prisma.service'

@Injectable()
export class PrismaPostsRepository implements PostsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const row = await this.prisma.post.findUnique({ where: { id } })
    if (!row) return null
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
