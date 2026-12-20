import {
  ConflictException,
  Controller,
  HttpCode,
  Patch,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common'
import { UpdateProfileImageUseCase } from '@/domain/application/use-cases/update-profile-image'
import { WrongCredentialsError } from '@/domain/application/use-cases/errors/wrong-credentials-error'
import type { ImageFile } from '@/domain/application/storage/image-storage'
import { CurrentUser } from '@/infra/auth/current-user-decorator'
import type { TokenSchema } from '@/infra/auth/jwt.strategy'
import { PhotoInterceptor, PhotoPipe } from '../pipes/profile-or-post-image'

import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('Users')
@ApiBearerAuth()
@Controller('/user')
export class EditProfileImageController {
  constructor(private editProfileImage: UpdateProfileImageUseCase) {}

  @Patch()
  @ApiOperation({ summary: 'Alterar a foto do perfil autenticado' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: {
    type: 'object', required: ['foto'], properties: { foto: { type: 'string', format: 'binary' } },
  } })
  @ApiResponse({ status: 204, description: 'Foto atualizada, sem corpo de resposta.' })
  @ApiResponse({ status: 400, description: 'Foto ausente ou inválida.' })
  @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
  @ApiResponse({ status: 409, description: 'Conflito ao atualizar a foto.' })
  @HttpCode(204)
  @UseInterceptors(PhotoInterceptor)
  async handle(
    @UploadedFile(PhotoPipe) image: ImageFile,
    @CurrentUser() user: TokenSchema,
  ) {
    const result = await this.editProfileImage.execute({
      userId: user.sub,
      image,
    })
    if (result.isLeft()) {
      const error = result.value
      if (error instanceof WrongCredentialsError)
        throw new UnauthorizedException(error.message)
      throw new ConflictException(error.message)
    }
  }
}
