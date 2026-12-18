import { InMemoryPostsRepository } from 'test/repositories/in-memory-posts-repository'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'
import { CreatePostUseCase } from './create-post'

describe('Create post', () => {
  const image = { bytes: new Uint8Array([1]), contentType: 'image/png' }

  it('creates a post without a description', async () => {
    const posts = new InMemoryPostsRepository()
    const storage = new InMemoryImageStorage()
    const post = await new CreatePostUseCase(posts, storage).execute({
      userId: 'author',
      image,
    })

    expect(await posts.findById(post.id.toString())).toBe(post)
    expect(await storage.exists(post.photoKey)).toBe(true)
    expect(post.userId.toString()).toBe('author')
    expect(post.createdAt).toBeInstanceOf(Date)
  })

  it('removes the upload if persistence fails', async () => {
    const posts = new InMemoryPostsRepository()
    const storage = new InMemoryImageStorage()
    vi.spyOn(posts, 'create').mockRejectedValueOnce(new Error('write failed'))
    await expect(
      new CreatePostUseCase(posts, storage).execute({
        userId: 'author',
        image,
      }),
    ).rejects.toThrow('write failed')
    expect(storage.items.size).toBe(0)
  })
})
