import { Controller, Get } from '@nestjs/common'
import { ListMyPostsUseCase } from '@/domain/application/use-cases/list-my-posts'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { JwtStrategy } from '@/infra/auth/jwt.strategy'

@Controller('my-posts')
export class ListMyPostsController {
  constructor(private listMyPosts: ListMyPostsUseCase) {}

  @Get()
  handle(@CurrentUser() user: Awaited<ReturnType<JwtStrategy['validate']>>) {
    return this.listMyPosts.execute(user.sub)
  }
}
