import { Module } from '@nestjs/common'
import { PrismaPostsRepository } from './prisma/repositories/prisma-posts-repository'
import { PostsRepository } from '@/domain/application/repositories/posts-repository'
import { PrismaService } from './prisma/prisma.service'
import { PrismaUsersRepository } from './prisma/repositories/prisma-users-repository'
import { UsersRepository } from '@/domain/application/repositories/users-repository'

@Module({
  providers: [
    PrismaService,
    { provide: PostsRepository, useClass: PrismaPostsRepository },
    {
      provide: UsersRepository,
      useClass: PrismaUsersRepository,
    },
  ],
  exports: [PrismaService, UsersRepository, PostsRepository],
})
export class DataBaseModule {}
