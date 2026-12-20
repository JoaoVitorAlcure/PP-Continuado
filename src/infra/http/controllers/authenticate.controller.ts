import { Public } from '@/infra/auth/public'
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  UnauthorizedException,
  UsePipes,
} from '@nestjs/common'
import z from 'zod'
import { ZodValidationPipe } from '../pipes/zod-validation-pipe'
import { AuthenticateUserUseCase } from '@/domain/application/use-cases/authenticate-user'
import { WrongCredentialsError } from '@/domain/application/use-cases/errors/wrong-credentials-error'

const authenticateBodySchema = z.object({
  email: z.email(),
  password: z.string(),
})

type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>

import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Auth')
@Controller('/login')
@Public()
export class AuthenticateController {
  constructor(private authenticateUser: AuthenticateUserUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Entrar com e-mail e senha' })
  @ApiBody({ schema: {
    type: 'object', required: ['email', 'password'],
    properties: { email: { type: 'string', format: 'email' }, password: { type: 'string', format: 'password' } },
  } })
  @ApiResponse({ status: 200, description: 'Token de acesso emitido.', schema: {
    type: 'object', required: ['access_token'], properties: { access_token: { type: 'string' } },
  } })
  @ApiResponse({ status: 400, description: 'Corpo inválido.' })
  @ApiResponse({ status: 401, description: 'Credenciais inválidas.' })
  @HttpCode(200)
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async handle(@Body() body: AuthenticateBodySchema) {
    const { email, password } = body

    const result = await this.authenticateUser.execute({
      email,
      password,
    })

    if (result.isLeft()) {
      const error = result.value

      if (error instanceof WrongCredentialsError) {
        throw new UnauthorizedException(error.message)
      }

      throw new BadRequestException(error)
    }

    const { accessToken } = result.value

    return {
      access_token: accessToken,
    }
  }
}
