import type { INestApplication } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { ImageStorage } from '@/domain/application/storage/image-storage'
import { AppModule } from '@/infra/app.module'
import { DataBaseModule } from '@/infra/database/database.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { UserFactory } from 'test/factories/make-user'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'

describe('GET /posts and /my-posts (E2E)', () => {
  const storage = new InMemoryImageStorage()
  let app: INestApplication
  let ownerToken: string
  let oldest: { id: string; photoUrl: string }
  let middle: typeof oldest
  let newest: typeof oldest

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DataBaseModule],
      providers: [UserFactory],
    })
      .overrideProvider(ImageStorage)
      .useValue(storage)
      .compile()
    app = moduleRef.createNestApplication()
    await app.init()

    const prisma = moduleRef.get(PrismaService)
    const users = moduleRef.get(UserFactory)
    const owner = await users.makePrismaUser({ username: 'alice', profileImage: 'alice-avatar' })
    const other = await users.makePrismaUser({ username: 'bob' })
    const ownerId = owner.id.toString()
    const otherId = other.id.toString()
    ownerToken = moduleRef.get(JwtService).sign({ sub: ownerId })

    async function createPost(userId: string, day: number) {
      const photoKey = await storage.upload(userId)
      const createdAt = new Date(Date.UTC(2026, 0, day))
      const post = await prisma.post.create({
        data: { userId, photoKey, createdAt, description: `Post ${day}` },
      })
      return { id: post.id, photoUrl: storage.getPublicUrl(photoKey) }
    }

    oldest = await createPost(ownerId, 1)
    newest = await createPost(ownerId, 3)
    middle = await createPost(otherId, 2)
  })

  afterAll(async () => {
    await app?.close()
  })

  test('GET /posts returns every post newest first with its public URL', async () => {
    const response = await request(app.getHttpServer())
      .get('/posts')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200)
    expect(response.body.posts).toMatchObject([newest, middle, oldest])
    const alice = { username: 'alice', avatarUrl: storage.getPublicUrl('alice-avatar') }
    expect(response.body.posts.map((post: { author: unknown }) => post.author)).toEqual([
      alice,
      { username: 'bob', avatarUrl: null },
      alice,
    ])
  })

  test('GET /my-posts returns only the owner’s posts newest first with public URLs', async () => {
    const response = await request(app.getHttpServer())
      .get('/my-posts')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200)
    expect(response.body.posts).toMatchObject([newest, oldest])
  })

  describe.each(['/posts', '/my-posts'])('GET %s', (path) => {
    test('returns 401 without a token', async () => {
      await request(app.getHttpServer()).get(path).expect(401)
    })

    test('returns 401 with an invalid token', async () => {
      await request(app.getHttpServer())
        .get(path)
        .set('Authorization', 'Bearer invalid-token')
        .expect(401)
    })
  })
})
