import { Controller, Get, NotFoundException, Param } from '@nestjs/common'
import { z } from 'zod'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import { GetPublicProfileUseCase } from '@/domain/application/use-cases/get-public-profile'

import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'
import { postsSchema } from '../swagger/post-schemas'

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class GetPublicProfileController {
  constructor(private getProfile: GetPublicProfileUseCase) {}

  @Get(':username')
  @ApiOperation({ summary: 'Consultar o perfil público e as publicações de um usuário' })
  @ApiParam({ name: 'username', type: String, description: 'Nome do usuário procurado.' })
  @ApiResponse({ status: 200, description: 'Perfil encontrado.', schema: {
    type: 'object', required: ['id', 'username', 'fotoDePerfilUrl', 'posts'],
    properties: {
      id: { type: 'string', format: 'uuid' }, username: { type: 'string' },
      fotoDePerfilUrl: { type: 'string', format: 'uri', nullable: true }, posts: postsSchema,
    },
  } })
  @ApiResponse({ status: 401, description: 'Token ausente ou inválido.' })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado.' })
  async handle(@Param('username', new ZodValidationPipe(z.string().min(1))) username: string) {
    const result = await this.getProfile.execute(username)
    if (result.isLeft()) throw new NotFoundException()
    return result.value
  }
}
