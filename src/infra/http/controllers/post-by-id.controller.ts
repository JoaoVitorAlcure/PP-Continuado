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

function postException(error: Error) {
  return error instanceof NotAllowedError
    ? new ForbiddenException(error.message)
    : new NotFoundException(error.message)
}

@Controller('/post/:id')
export class PostByIdController {
  constructor(
    private editPost: EditPostUseCase,
    private deletePost: DeletePostUseCase,
  ) {}

  @Patch()
  @HttpCode(204)
  async edit(
    @Param('id') id: string,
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
  @HttpCode(200)
  async remove(@Param('id') id: string, @CurrentUser() user: TokenSchema) {
    const result = await this.deletePost.execute({ id, userId: user.sub })
    if (result.isLeft()) throw postException(result.value)
  }
}
