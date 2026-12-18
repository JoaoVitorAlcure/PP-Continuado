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

@Controller('/user')
export class EditProfileImageController {
  constructor(private editProfileImage: UpdateProfileImageUseCase) {}

  @Patch()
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
