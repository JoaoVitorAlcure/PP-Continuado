import z from 'zod'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Patch,
  UnauthorizedException,
} from '@nestjs/common'
import { UpdateUserNameUseCase } from '@/domain/application/use-cases/update-user-name'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { TokenSchema } from '@/infra/auth/jwt.strategy'
import { WrongCredentialsError } from '@/domain/application/use-cases/errors/wrong-credentials-error'

const editUserNameBodySchema = z.object({
  userName: z.string().nonempty(),
})

const bodyValidationPipe = new ZodValidationPipe(editUserNameBodySchema)

type EditUserNameBodySchema = z.infer<typeof editUserNameBodySchema>

import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Users')
@ApiBearerAuth()
@Controller('/my-name')
export class EditUserNameController {
  constructor(private editUserName: UpdateUserNameUseCase) {}

  @Patch()
  @ApiOperation({ summary: 'Alterar o nome do usuário autenticado' })
  @ApiBody({ schema: {
    type: 'object', required: ['userName'], properties: { userName: { type: 'string', minLength: 1 } },
  } })
  @ApiResponse({ status: 204, description: 'Nome atualizado, sem corpo de resposta.' })
  @ApiResponse({ status: 400, description: 'Nome inválido.' })
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
  @HttpCode(204)
  async handle(
    @Body(bodyValidationPipe) body: EditUserNameBodySchema,
    @CurrentUser() user: TokenSchema,
  ) {
    const { userName } = body
    const userId = user.sub
    const result = await this.editUserName.execute({
      userId,
      name: userName,
    })

    if (result.isLeft()) {
      const error = result.value

      if (error instanceof WrongCredentialsError) {
        throw new UnauthorizedException(error.message)
      }

      throw new BadRequestException(error)
    }
  }
}
