import type { ApiBodyOptions } from '@nestjs/swagger'

type BodySchema = Extract<ApiBodyOptions, { schema: unknown }>['schema']

export const postsSchema: BodySchema = {
  type: 'array',
  items: {
    type: 'object',
    required: ['id', 'userId', 'description', 'photoUrl', 'createdAt'],
    properties: {
      id: { type: 'string', format: 'uuid' },
      userId: { type: 'string', format: 'uuid' },
      description: { type: 'string', nullable: true },
      photoUrl: { type: 'string', format: 'uri' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },
}

export const postListSchema: BodySchema = {
  type: 'object',
  required: ['posts'],
  properties: { posts: postsSchema },
}
