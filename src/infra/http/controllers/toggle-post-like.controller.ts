import { Controller, HttpCode, NotFoundException, Param, Post } from '@nestjs/common'
import { TogglePostLikeUseCase } from '@/domain/application/use-cases/toggle-post-like'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { JwtStrategy } from '@/infra/auth/jwt.strategy'

@Controller('posts')
export class TogglePostLikeController {
  constructor(private toggleLike: TogglePostLikeUseCase) {}

  @Post(':id/like')
  @HttpCode(200)
  async handle(
    @Param('id') postId: string,
    @CurrentUser() user: Awaited<ReturnType<JwtStrategy['validate']>>,
  ) {
    const result = await this.toggleLike.execute(postId, user.sub)
    if (result.isLeft()) throw new NotFoundException()
    return result.value
  }
}
