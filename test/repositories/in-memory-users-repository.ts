import { UsersRepository } from '@/domain/application/repositories/users-repository'
import { User } from '@/domain/enterprise/entities/user'

export class InMemoryUsersRepository implements UsersRepository {
  public items: User[] = []

  async findById(id: string) {
    const user = this.items.find((item) => item.id.toString() === id)

    if (!user) {
      return null
    }

    return user
  }

  async findByEmail(email: string) {
    const user = this.items.find((item) => item.email === email)

    if (!user) {
      return null
    }

    return user
  }

  async save(user: User): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === user.id)

    this.items[itemIndex] = user
  }

  async create(user: User) {
    this.items.push(user)
  }

  async replaceProfileImage(id: string, previous: string | null, key: string) {
    const user = await this.findById(id)
    if (!user || (user.profileImage ?? null) !== previous) return false
    user.profileImage = key
    return true
  }
  async findByUsername(username: string) {
    return this.items.find((user) => user.username === username) ?? null
  }
}
