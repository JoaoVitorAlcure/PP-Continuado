import type { INestApplication } from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { ImageStorage } from '@/domain/application/storage/image-storage'
import { AppModule } from '@/infra/app.module'
import { DataBaseModule } from '@/infra/database/database.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { UserFactory } from 'test/factories/make-user'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'

describe('public profile and likes (E2E)', () => {
  const storage = new InMemoryImageStorage()
  let app: INestApplication
  let token: string
  let profilePath: string
  let likePath: string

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
    const user = await moduleRef.get(UserFactory).makePrismaUser()
    const userId = user.id.toString()
    token = moduleRef.get(JwtService).sign({ sub: userId })
    const post = await moduleRef.get(PrismaService).post.create({
      data: { userId, photoKey: 'post-photo' },
    })
    profilePath = `/users/${encodeURIComponent(user.username)}`
    likePath = `/posts/${post.id}/like`
  })

  afterAll(async () => {
    await app?.close()
  })

  it('serves the profile only with authentication', async () => {
    const client = request(app.getHttpServer())
    await client.get(profilePath).expect(401)
    await client.get('/users/missing').set('Authorization', `Bearer ${token}`).expect(404)
    const response = await client.get(profilePath).set('Authorization', `Bearer ${token}`).expect(200)
    expect(response.body.posts).toMatchObject([{ photoUrl: storage.getPublicUrl('post-photo') }])
  })

  it('serializes simultaneous toggles for the authenticated user', async () => {
    const client = request(app.getHttpServer())
    await client.post(likePath).expect(401)
    await client.post('/posts/missing/like').set('Authorization', `Bearer ${token}`).expect(400)
    await client.post(`/posts/${randomUUID()}/like`).set('Authorization', `Bearer ${token}`).expect(404)
    const toggle = () => client.post(likePath).set('Authorization', `Bearer ${token}`).expect(200)
    const responses = await Promise.all([toggle(), toggle()])
    expect(responses.map((response) => response.body)).toEqual(expect.arrayContaining([
      { liked: true, likesCount: 1 },
      { liked: false, likesCount: 0 },
    ]))
  })
})
