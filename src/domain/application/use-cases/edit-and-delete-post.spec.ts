import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { Post } from '@/domain/enterprise/entities/post'
import { InMemoryPostsRepository } from 'test/repositories/in-memory-posts-repository'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'
import { DeletePostUseCase } from './delete-post'
import { EditPostUseCase } from './edit-post'
import { ResourceNotFoundError } from './errors/resource-not-found-error'

describe('Edit and delete a post', () => {
  const userId = 'owner'
  const photoKey = 'owner/photo'
  let posts: InMemoryPostsRepository
  let storage: InMemoryImageStorage
  let edit: EditPostUseCase
  let remove: DeletePostUseCase
  let post: Post
  let id: string

  beforeEach(async () => {
    posts = new InMemoryPostsRepository()
    storage = new InMemoryImageStorage()
    edit = new EditPostUseCase(posts)
    remove = new DeletePostUseCase(posts, storage)
    post = Post.create({
      userId: new UniqueEntityID(userId),
      photoKey,
      description: 'original',
    })
    id = post.id.toString()
    await posts.create(post)
    storage.completeUpload(photoKey)
  })

  it('changes only the description', async () => {
    const result = await edit.execute({ id, userId, description: 'edited' })
    expect(result.isRight()).toBe(true)
    expect(await posts.findById(id)).toMatchObject({
      id: post.id,
      userId: post.userId,
      createdAt: post.createdAt,
      photoKey,
      description: 'edited',
    })
  })

  it('removes the post and its image', async () => {
    const result = await remove.execute({ id, userId })
    expect(result.isRight()).toBe(true)
    expect(await posts.findById(id)).toBeNull()
    expect(await storage.exists(photoKey)).toBe(false)
  })

  it('denies both operations for another user', async () => {
    const request = { id, userId: 'other' }
    expect(
      (await edit.execute({ ...request, description: 'edited' })).value,
    ).toBeInstanceOf(NotAllowedError)
    expect((await remove.execute(request)).value).toBeInstanceOf(
      NotAllowedError,
    )
    expect((await posts.findById(id))?.description).toBe('original')
    expect(await storage.exists(photoKey)).toBe(true)
  })

  it('reports a missing post for both operations', async () => {
    const request = { id: 'missing', userId }
    expect(
      (await edit.execute({ ...request, description: 'edited' })).value,
    ).toBeInstanceOf(ResourceNotFoundError)
    expect((await remove.execute(request)).value).toBeInstanceOf(
      ResourceNotFoundError,
    )
  })

  it('keeps the post available for retry if storage deletion fails', async () => {
    vi.spyOn(storage, 'delete').mockRejectedValueOnce(
      new Error('storage unavailable'),
    )
    await expect(remove.execute({ id, userId })).rejects.toThrow(
      'storage unavailable',
    )
    expect(await posts.findById(id)).toBe(post)
    expect((await remove.execute({ id, userId })).isRight()).toBe(true)
  })
})
