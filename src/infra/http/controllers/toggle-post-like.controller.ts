import { Controller, HttpCode, NotFoundException, Param, Post } from '@nestjs/common'
import { z } from 'zod'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import { TogglePostLikeUseCase } from '@/domain/application/use-cases/toggle-post-like'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { JwtStrategy } from '@/infra/auth/jwt.strategy'

import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Posts')
@ApiBearerAuth()
@Controller('posts')
export class TogglePostLikeController {
  constructor(private toggleLike: TogglePostLikeUseCase) {}

  @Post(':id/like')
  @ApiOperation({ summary: 'Adicionar ou remover minha curtida em uma publicação' })
  @ApiParam({ name: 'id', type: String, format: 'uuid', description: 'ID da publicação.' })
  @ApiResponse({ status: 200, description: 'Estado da minha curtida e total na publicação.', schema: {
    type: 'object', required: ['liked', 'likesCount'],
    properties: { liked: { type: 'boolean' }, likesCount: { type: 'integer', minimum: 0 } },
  } })
  @ApiResponse({ status: 401, description: 'Token ausente ou inválido.' })
  @ApiResponse({ status: 404, description: 'Publicação não encontrada.' })
  @HttpCode(200)
  async handle(
    @Param('id', new ZodValidationPipe(z.string().uuid())) postId: string,
    @CurrentUser() user: Awaited<ReturnType<JwtStrategy['validate']>>,
  ) {
    const result = await this.toggleLike.execute(postId, user.sub)
    if (result.isLeft()) throw new NotFoundException()
    return result.value
  }
}
