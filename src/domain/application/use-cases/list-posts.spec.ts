import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Post } from '@/domain/enterprise/entities/post'
import { InMemoryPostsRepository } from 'test/repositories/in-memory-posts-repository'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'
import { ListMyPostsUseCase } from './list-my-posts'
import { ListPostsUseCase } from './list-posts'

describe('post listings', () => {
  let posts: InMemoryPostsRepository
  const storage = new InMemoryImageStorage()

  async function addPost(userId: string, day: number) {
    const photoKey = `image-${day}`
    const createdAt = new Date(Date.UTC(2026, 0, day))
    const post = Post.create({
      userId: new UniqueEntityID(userId),
      description: photoKey,
      createdAt,
      photoKey,
    })
    await posts.create(post)
    return {
      id: post.id.toString(),
      userId,
      description: photoKey,
      photoUrl: storage.getPublicUrl(photoKey),
      createdAt,
    }
  }

  beforeEach(() => {
    posts = new InMemoryPostsRepository()
  })

  it('lists posts from all authors, newest first, with public photos', async () => {
    const older = await addPost('first', 1)
    const newer = await addPost('second', 2)
    posts.authors.set('first', { username: 'alice', profileImage: 'alice-avatar' })
    posts.authors.set('second', { username: 'bob', profileImage: null })
    expect(await new ListPostsUseCase(posts, storage).execute()).toEqual({
      posts: [
        { ...newer, author: { username: 'bob', avatarUrl: null } },
        { ...older, author: { username: 'alice', avatarUrl: storage.getPublicUrl('alice-avatar') } },
      ],
    })
  })

  it('lists only the requested author, newest first, with public photos', async () => {
    const older = await addPost('first', 1)
    await addPost('second', 3)
    const newer = await addPost('first', 2)
    const list = new ListMyPostsUseCase(posts, storage)
    expect(await list.execute('first')).toEqual({ posts: [newer, older] })
    expect(await list.execute('third')).toEqual({ posts: [] })
  })
})
