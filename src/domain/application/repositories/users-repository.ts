import { User } from '@/domain/enterprise/entities/user'

export abstract class UsersRepository {
  abstract findByUsername(username: string): Promise<User | null>
  abstract findById(id: string): Promise<User | null>
  abstract findByEmail(email: string): Promise<User | null>
  abstract save(user: User): Promise<void>
  abstract replaceProfileImage(
    id: string,
    previous: string | null,
    key: string,
  ): Promise<boolean>
  abstract create(user: User): Promise<void>
}
