import { randomUUID } from 'node:crypto'
import { INestApplication } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { ImageStorage } from '@/domain/application/storage/image-storage'
import { AppModule } from '@/infra/app.module'
import { DataBaseModule } from '@/infra/database/database.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { UserFactory } from 'test/factories/make-user'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'

describe('PATCH and DELETE /post/:id (E2E)', () => {
  const storage = new InMemoryImageStorage()
  let app: INestApplication
  let prisma: PrismaService
  let ownerId: string
  let ownerToken: string
  let otherToken: string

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
    prisma = moduleRef.get(PrismaService)
    const users = moduleRef.get(UserFactory)
    const jwt = moduleRef.get(JwtService)
    ownerId = (await users.makePrismaUser()).id.toString()
    const otherUser = await users.makePrismaUser()
    ownerToken = jwt.sign({ sub: ownerId })
    otherToken = jwt.sign({ sub: otherUser.id.toString() })
  })

  afterAll(async () => {
    await app.close()
  })

  async function createOwnedPost() {
    const photoKey = await storage.upload(ownerId)
    return prisma.post.create({
      data: { userId: ownerId, photoKey, description: 'Original' },
    })
  }

  test('PATCH returns 204 and persists only the new description', async () => {
    const post = await createOwnedPost()
    await request(app.getHttpServer())
      .patch(`/post/${post.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ descricao: 'Editada' })
      .expect(204)
    expect(await prisma.post.findUnique({ where: { id: post.id } })).toEqual({
      ...post, description: 'Editada',
    })
    expect(await storage.exists(post.photoKey)).toBe(true)
  })

  test('DELETE returns 200 and removes the post and its image', async () => {
    const post = await createOwnedPost()
    expect(await storage.exists(post.photoKey)).toBe(true)
    await request(app.getHttpServer())
      .delete(`/post/${post.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200)
    expect(await prisma.post.findUnique({ where: { id: post.id } })).toBeNull()
    expect(await storage.exists(post.photoKey)).toBe(false)
  })

  describe.each(['PATCH', 'DELETE'] as const)('%s /post/:id', (method) => {
    function send(id: string) {
      const client = request(app.getHttpServer())
      const path = `/post/${id}`
      return method === 'PATCH'
        ? client.patch(path).send({ descricao: 'Editada' })
        : client.delete(path)
    }

    test.each([
      { status: 401, reason: 'without a token' },
      { status: 403, reason: 'for another user' },
    ])('returns $status $reason and preserves the post and image', async ({ status }) => {
      const post = await createOwnedPost()
      const response = send(post.id)
      if (status === 403) response.set('Authorization', `Bearer ${otherToken}`)
      await response.expect(status)
      expect(await prisma.post.findUnique({ where: { id: post.id } })).toEqual(post)
      expect(await storage.exists(post.photoKey)).toBe(true)
    })

    test('returns 404 for an unknown post', async () => {
      await send(randomUUID()).set('Authorization', `Bearer ${ownerToken}`).expect(404)
    })
  })
})
