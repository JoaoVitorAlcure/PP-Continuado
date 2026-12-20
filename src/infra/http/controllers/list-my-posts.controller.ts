import { Controller, Get } from '@nestjs/common'
import { ListMyPostsUseCase } from '@/domain/application/use-cases/list-my-posts'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { JwtStrategy } from '@/infra/auth/jwt.strategy'

import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { postListSchema } from '../swagger/post-schemas'

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('my-posts')
export class ListMyPostsController {
  constructor(private listMyPosts: ListMyPostsUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Listar minhas publicações, das mais recentes às mais antigas' })
  @ApiResponse({ status: 200, description: 'Publicações do usuário autenticado.', schema: postListSchema })
  @ApiResponse({ status: 401, description: 'Token ausente ou inválido.' })
  handle(@CurrentUser() user: Awaited<ReturnType<JwtStrategy['validate']>>) {
    return this.listMyPosts.execute(user.sub)
  }
}
