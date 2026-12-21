import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  HttpCode,
  NotFoundException,
  Param,
  Patch,
} from '@nestjs/common'
import { z } from 'zod'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { EditPostUseCase } from '@/domain/application/use-cases/edit-post'
import { DeletePostUseCase } from '@/domain/application/use-cases/delete-post'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { TokenSchema } from '@/infra/auth/jwt.strategy'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'

const editBody = z.object({ descricao: z.string() })
const postIdPipe = new ZodValidationPipe(z.string().uuid())

function postException(error: Error) {
  return error instanceof NotAllowedError
    ? new ForbiddenException(error.message)
    : new NotFoundException(error.message)
}

import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Posts')
@ApiBearerAuth()
@ApiParam({ name: 'id', type: String, format: 'uuid', description: 'ID da publicação.' })
@ApiResponse({ status: 401, description: 'Token ausente ou inválido.' })
@ApiResponse({ status: 403, description: 'A publicação pertence a outro usuário.' })
@ApiResponse({ status: 404, description: 'Publicação não encontrada.' })
@Controller('/post/:id')
export class PostByIdController {
  constructor(
    private editPost: EditPostUseCase,
    private deletePost: DeletePostUseCase,
  ) {}

  @Patch()
  @ApiOperation({ summary: 'Editar a descrição de uma publicação própria' })
  @ApiBody({ schema: {
    type: 'object', required: ['descricao'], properties: { descricao: { type: 'string' } },
  } })
  @ApiResponse({ status: 204, description: 'Descrição atualizada, sem corpo de resposta.' })
  @ApiResponse({ status: 400, description: 'Descrição ausente ou inválida.' })
  @HttpCode(204)
  async edit(
    @Param('id', postIdPipe) id: string,
    @CurrentUser() user: TokenSchema,
    @Body(new ZodValidationPipe(editBody)) body: z.infer<typeof editBody>,
  ) {
    const result = await this.editPost.execute({
      id,
      userId: user.sub,
      description: body.descricao,
    })
    if (result.isLeft()) throw postException(result.value)
  }

  @Delete()
  @ApiOperation({ summary: 'Excluir uma publicação própria' })
  @ApiResponse({ status: 200, description: 'Publicação excluída.' })
  @HttpCode(200)
  async remove(@Param('id', postIdPipe) id: string, @CurrentUser() user: TokenSchema) {
    const result = await this.deletePost.execute({ id, userId: user.sub })
    if (result.isLeft()) throw postException(result.value)
  }
}
