import { Controller, Get, NotFoundException, Param } from '@nestjs/common'
import { GetPublicProfileUseCase } from '@/domain/application/use-cases/get-public-profile'

@Controller('users')
export class GetPublicProfileController {
  constructor(private getProfile: GetPublicProfileUseCase) {}

  @Get(':username')
  async handle(@Param('username') username: string) {
    const result = await this.getProfile.execute(username)
    if (result.isLeft()) throw new NotFoundException()
    return result.value
  }
}
