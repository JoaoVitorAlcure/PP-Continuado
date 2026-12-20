import { Injectable } from '@nestjs/common'
import { left, right } from '@/core/either'
import { PostsRepository } from '../repositories/posts-repository'
import { UsersRepository } from '../repositories/users-repository'
import { ImageStorage } from '../storage/image-storage'
import { ResourceNotFoundError } from './errors/resource-not-found-error'
import { publicPost } from './list-posts'

@Injectable()
export class GetPublicProfileUseCase {
  constructor(
    private users: UsersRepository,
    private posts: PostsRepository,
    private storage: ImageStorage,
  ) {}

  async execute(username: string) {
    const user = await this.users.findByUsername(username)
    if (!user) return left(new ResourceNotFoundError())

    const id = user.id.toString()
    const posts = await this.posts.findMany(id)
    return right({
      id,
      username: user.username,
      fotoDePerfilUrl: user.profileImage ? this.storage.getPublicUrl(user.profileImage) : null,
      posts: posts.map((post) => publicPost(post, this.storage)),
    })
  }
}
