import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe'
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Post,
  UsePipes,
} from '@nestjs/common'
import z from 'zod'
import { RegisterUserUseCase } from '@/domain/application/use-cases/register-user'
import { UserAlreadyExistsError } from '@/domain/application/use-cases/errors/user-already-exists-error'
import { Public } from '@/infra/auth/public'

export const createAccountSchema = z.object({
  username: z.string().nonempty(),
  email: z.email(),
  password: z.string().min(6).regex(/[^a-zA-Z0-9]/),
})

type CreateAccountBodySchema = z.infer<typeof createAccountSchema>

import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Users')
@Controller('/user')
@Public()
export class CreateAccountController {
  constructor(private createUser: RegisterUserUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Criar uma conta' })
  @ApiBody({ schema: {
    type: 'object', required: ['username', 'email', 'password'],
    properties: {
      username: { type: 'string', minLength: 1 },
      email: { type: 'string', format: 'email' },
      password: { type: 'string', format: 'password', minLength: 6, pattern: '[^a-zA-Z0-9]' },
    },
  } })
  @ApiResponse({ status: 201, description: 'Conta criada.' })
  @ApiResponse({ status: 400, description: 'Dados de cadastro inválidos.' })
  @ApiResponse({ status: 409, description: 'Conta já cadastrada.' })
  @UsePipes(new ZodValidationPipe(createAccountSchema))
  async handle(@Body() body: CreateAccountBodySchema) {
    const { username, email, password } = body
    const result = await this.createUser.execute({
      username,
      email,
      password,
    })

    if (result.isLeft()) {
      const error = result.value

      if (error instanceof UserAlreadyExistsError) {
        throw new ConflictException(error.message)
      }

      throw new BadRequestException(error)
    }
  }
}
