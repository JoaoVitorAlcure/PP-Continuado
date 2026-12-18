import { Either, left, right } from '@/core/either'
import { User } from '@/domain/enterprise/entities/user'
import { UsersRepository } from '../repositories/users-repository'
import { WrongCredentialsError } from './errors/wrong-credentials-error'
import { Injectable } from '@nestjs/common'
import { ImageStorage, ImageFile } from '../storage/image-storage'

export class ProfileImageChangedError extends Error {}

interface UpdateProfileImageUseCaseRequest {
  userId: string
  image: ImageFile
}

type UpdateProfileImageUseCaseResponse = Either<
  WrongCredentialsError | ProfileImageChangedError,
  {
    user: User
  }
>

@Injectable()
export class UpdateProfileImageUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private storage: ImageStorage,
  ) {}

  async execute({
    userId,
    image,
  }: UpdateProfileImageUseCaseRequest): Promise<UpdateProfileImageUseCaseResponse> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      return left(new WrongCredentialsError())
    }

    const previous = user.profileImage ?? null
    const key = await this.storage.upload(userId, image)
    let replaced: boolean
    try {
      replaced = await this.usersRepository.replaceProfileImage(
        userId,
        previous,
        key,
      )
    } catch (error) {
      await this.storage.delete(key)
      throw error
    }
    if (!replaced) {
      await this.storage.delete(key)
      return left(
        new ProfileImageChangedError('Profile image changed concurrently'),
      )
    }
    user.profileImage = key
    if (previous) await this.storage.delete(previous)

    return right({
      user,
    })
  }
}
