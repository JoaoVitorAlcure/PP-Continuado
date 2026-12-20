import { describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Post } from '@/domain/enterprise/entities/post'
import { User } from '@/domain/enterprise/entities/user'
import { InMemoryPostsRepository } from 'test/repositories/in-memory-posts-repository'
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'
import { GetPublicProfileUseCase } from './get-public-profile'
import { ResourceNotFoundError } from './errors/resource-not-found-error'

describe('get public profile', () => {
  const storage = new InMemoryImageStorage()

  it('returns public fields and only the author’s posts, newest first', async () => {
    const users = new InMemoryUsersRepository()
    const posts = new InMemoryPostsRepository()
    const user = User.create({
      username: 'alice',
      email: 'alice@example.org',
      password: 'private',
      profileImage: 'avatar',
    })
    await users.create(user)
    for (const day of [1, 2, 3]) {
      await posts.create(Post.create({
        userId: day === 2 ? new UniqueEntityID() : user.id,
        photoKey: `image-${day}`,
        description: null,
        createdAt: new Date(Date.UTC(2026, 0, day)),
      }))
    }

    const result = await new GetPublicProfileUseCase(users, posts, storage).execute('alice')
    expect(result.value).toEqual({
      id: user.id.toString(),
      username: 'alice',
      fotoDePerfilUrl: storage.getPublicUrl('avatar'),
      posts: [3, 1].map((day) => expect.objectContaining({
        photoUrl: storage.getPublicUrl(`image-${day}`),
      })),
    })
  })

  it('returns not found for an unknown username', async () => {
    const getProfile = new GetPublicProfileUseCase(
      new InMemoryUsersRepository(), new InMemoryPostsRepository(), storage,
    )
    const result = await getProfile.execute('missing')
    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(ResourceNotFoundError)
  })
})
