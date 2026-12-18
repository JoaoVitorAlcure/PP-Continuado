import { Module } from '@nestjs/common'
import { CreateAccountController } from './controllers/create-account.controller'
import { DataBaseModule } from '../database/database.module'
import { RegisterUserUseCase } from '@/domain/application/use-cases/register-user'
import { CryptographyModule } from '../cryptography/cryptography.module'
import { AuthenticateController } from './controllers/authenticate.controller'
import { AuthenticateUserUseCase } from '@/domain/application/use-cases/authenticate-user'
import { EditProfileImageController } from './controllers/edit-profile-image.controller'
import { UpdateProfileImageUseCase } from '@/domain/application/use-cases/update-profile-image'
import { EditUserNameController } from './controllers/edit-user-name.controller'
import { UpdateUserNameUseCase } from '@/domain/application/use-cases/update-user-name'

@Module({
  imports: [DataBaseModule, CryptographyModule],
  controllers: [
    CreateAccountController,
    AuthenticateController,
    EditProfileImageController,
    EditUserNameController,
  ],
  providers: [
    RegisterUserUseCase,
    AuthenticateUserUseCase,
    UpdateProfileImageUseCase,
    UpdateUserNameUseCase,
  ],
})
export class HTTPModule {}
