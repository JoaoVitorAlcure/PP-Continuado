import { describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'
import { InMemoryPostsRepository } from 'test/repositories/in-memory-posts-repository'
import { Post } from './post'

describe('Post', () => {
  const props = { userId: new UniqueEntityID(), photoKey: 'photos/sea.jpg' }

  it('creates a post for its author without requiring a description', () => {
    const post = Post.create(props)

    expect(post.userId).toBe(props.userId)
    expect(post.photoKey).toBe(props.photoKey)
    expect(post.id).toBeInstanceOf(UniqueEntityID)
    expect(post.createdAt).toBeInstanceOf(Date)
    expect(post.description).toBeUndefined()
  })

  it.each([null, 'Sea at dawn'])('preserves description %s on reconstitution', (description) => {
    const id = new UniqueEntityID()
    const createdAt = new Date('2025-01-01')
    const post = Post.create({ ...props, description, createdAt }, id)

    expect(post.id).toBe(id)
    expect(post.createdAt).toEqual(createdAt)
    expect(post.description).toBe(description)
  })

  it('finds the stored post by post ID, not author ID', async () => {
    const repository = new InMemoryPostsRepository()
    const post = Post.create(props)
    await repository.create(post)

    expect(await repository.findById(post.id.toString())).toBe(post)
    expect(await repository.findById(props.userId.toString())).toBeNull()
  })
})
