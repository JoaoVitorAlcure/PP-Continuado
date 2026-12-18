import { Injectable } from '@nestjs/common'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Post } from '@/domain/enterprise/entities/post'
import { PostsRepository } from '../repositories/posts-repository'
import { ImageFile, ImageStorage } from '../storage/image-storage'

interface CreatePostRequest {
  userId: string
  description?: string
  image: ImageFile
}

@Injectable()
export class CreatePostUseCase {
  constructor(
    private posts: PostsRepository,
    private storage: ImageStorage,
  ) {}

  async execute({
    userId,
    description,
    image,
  }: CreatePostRequest): Promise<Post> {
    const photoKey = await this.storage.upload(userId, image)
    const post = Post.create({
      userId: new UniqueEntityID(userId),
      description,
      photoKey,
    })
    try {
      await this.posts.create(post)
    } catch (error) {
      await this.storage.delete(photoKey)
      throw error
    }
    return post
  }
}
