import { describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { Post } from '@/domain/enterprise/entities/post'
import { InMemoryPostsRepository } from 'test/repositories/in-memory-posts-repository'
import { ResourceNotFoundError } from './errors/resource-not-found-error'
import { TogglePostLikeUseCase } from './toggle-post-like'

describe('toggle post like', () => {
  it('toggles only the current user’s like and counts all likes on the post', async () => {
    const posts = new InMemoryPostsRepository()
    const post = Post.create({ userId: new UniqueEntityID(), photoKey: 'photo', description: null })
    await posts.create(post)
    const toggle = new TogglePostLikeUseCase(posts)
    const id = post.id.toString()
    expect((await toggle.execute(id, 'alice')).value).toEqual({ liked: true, likesCount: 1 })
    expect((await toggle.execute(id, 'bob')).value).toEqual({ liked: true, likesCount: 2 })
    expect((await toggle.execute(id, 'alice')).value).toEqual({ liked: false, likesCount: 1 })
  })

  it('returns not found for an unknown post', async () => {
    const toggle = new TogglePostLikeUseCase(new InMemoryPostsRepository())
    const result = await toggle.execute('missing', 'alice')
    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(ResourceNotFoundError)
  })
})
