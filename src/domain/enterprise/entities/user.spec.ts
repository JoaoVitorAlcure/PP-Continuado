import { describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { User } from './user'

describe('User', () => {
  const props = { username: 'ana', email: 'ana@example.com', password: 'hash' }

  it('creates a user without a profile image', () => {
    const user = User.create(props)

    expect(user).toMatchObject(props)
    expect(user.id).toBeInstanceOf(UniqueEntityID)
    expect(user.createdAt).toBeInstanceOf(Date)
    expect(user.profileImage).toBeUndefined()
  })

  it('preserves identity, date and a nullable profile image on reconstitution', () => {
    const id = new UniqueEntityID()
    const createdAt = new Date('2025-01-01')
    const user = User.create({ ...props, createdAt, profileImage: null }, id)

    expect(user.id).toBe(id)
    expect(user.createdAt).toEqual(createdAt)
    expect(user.profileImage).toBeNull()
  })

  it('finds the stored user by ID and email', async () => {
    const repository = new InMemoryUsersRepository()
    const user = User.create(props)
    await repository.create(user)

    expect(await repository.findById(user.id.toString())).toBe(user)
    expect(await repository.findByEmail(props.email)).toBe(user)
    expect(await repository.findById('missing')).toBeNull()
    expect(await repository.findByEmail('missing@example.com')).toBeNull()
  })
})
