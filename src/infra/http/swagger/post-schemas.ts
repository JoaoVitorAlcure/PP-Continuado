import type { ApiBodyOptions } from '@nestjs/swagger'

type BodySchema = Extract<ApiBodyOptions, { schema: unknown }>['schema']

const postSchema = {
    type: 'object',
    required: ['id', 'userId', 'description', 'photoUrl', 'createdAt'],
    properties: {
      id: { type: 'string', format: 'uuid' },
      userId: { type: 'string', format: 'uuid' },
      description: { type: 'string', nullable: true },
      photoUrl: { type: 'string', format: 'uri' },
      createdAt: { type: 'string', format: 'date-time' },
    },
}

export const postsSchema: BodySchema = {
  type: 'array',
  items: postSchema,
}

export const postListSchema: BodySchema = {
  type: 'object',
  required: ['posts'],
  properties: { posts: postsSchema },
}

export const postListWithAuthorsSchema: BodySchema = {
  ...postListSchema,
  properties: {
    posts: {
      type: 'array',
      items: {
        ...postSchema,
        required: [...postSchema.required, 'author'],
        properties: {
          ...postSchema.properties,
          author: {
            type: 'object',
            required: ['username', 'avatarUrl'],
            properties: {
              username: { type: 'string' },
              avatarUrl: { type: 'string', format: 'uri', nullable: true },
            },
          },
        },
      },
    },
  },
}
