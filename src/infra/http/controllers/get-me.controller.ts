import { Controller, Get, NotFoundException } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { GetCurrentUserUseCase } from "@/domain/application/use-cases/get-current-user";
import { CurrentUser } from "@/infra/auth/current-user-decorator";
import type { TokenSchema } from "@/infra/auth/jwt.strategy";

const errorSchema = {
  type: "object",
  required: ["statusCode", "message"],
  properties: {
    statusCode: { type: "integer" },
    message: { type: "string" },
    error: { type: "string" },
  },
};

@ApiTags("Users")
@ApiBearerAuth()
@Controller()
export class GetMeController {
  constructor(private getCurrentUser: GetCurrentUserUseCase) {}

  @Get("/me")
  @ApiOperation({ summary: "Consultar o usuário autenticado" })
  @ApiResponse({
    status: 200,
    description: "Dados básicos do usuário autenticado.",
    schema: {
      type: "object",
      required: ["id", "username"],
      additionalProperties: false,
      properties: { id: { type: "string" }, username: { type: "string" } },
    },
  })
  @ApiResponse({
    status: 401,
    description: "Token ausente ou inválido.",
    schema: errorSchema,
  })
  @ApiResponse({
    status: 404,
    description: "Usuário não encontrado.",
    schema: errorSchema,
  })
  async handle(@CurrentUser() user: TokenSchema) {
    const result = await this.getCurrentUser.execute({ userId: user.sub });
    if (result.isLeft()) throw new NotFoundException(result.value.message);

    const { id, username } = result.value.user;
    return { id: id.toString(), username };
  }
}
