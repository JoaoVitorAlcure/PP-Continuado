import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository'
import { UpdateProfileImageUseCase } from './update-profile-image'
import { makeUser } from 'test/factories/make-user'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'

let inMemoryUsersRepository: InMemoryUsersRepository
let sut: UpdateProfileImageUseCase
let storage: InMemoryImageStorage
const image = { contentType: 'image/png', bytes: new Uint8Array([1]) }

describe('Update Profile Image', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository()
    storage = new InMemoryImageStorage()
    sut = new UpdateProfileImageUseCase(inMemoryUsersRepository, storage)
  })

  it('should be able to update the profile image', async () => {
    await inMemoryUsersRepository.create(
      makeUser(
        {
          profileImage: 'users/123456/old.png',
        },
        new UniqueEntityID('123456'),
      ),
    )

    storage.completeUpload('users/123456/old.png')
    const result = await sut.execute({
      userId: '123456',
      image,
    })

    expect(result.isRight()).toBe(true)
    expect([...storage.items]).toEqual([
      inMemoryUsersRepository.items[0].profileImage,
    ])
    expect(storage.items.has('users/123456/old.png')).toBe(false)
  })

  it('should not be able to update another user profile image', async () => {
    await inMemoryUsersRepository.create(
      makeUser(
        {
          profileImage: 'users/123456/old.png',
        },
        new UniqueEntityID('123456'),
      ),
    )

    const result = await sut.execute({
      userId: 'wrong',
      image,
    })

    expect(result.isLeft()).toBe(true)
    expect(inMemoryUsersRepository.items[0].profileImage).toEqual(
      'users/123456/old.png',
    )
  })
})
