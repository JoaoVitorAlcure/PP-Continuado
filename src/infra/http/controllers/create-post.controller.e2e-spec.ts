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

describe('POST /post (E2E)', () => {
  const storage = new InMemoryImageStorage()
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL1sAAAAASUVORK5CYII=',
    'base64',
  )
  let app: INestApplication
  let prisma: PrismaService
  let userId: string
  let token: string

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DataBaseModule],
      providers: [UserFactory],
    }).overrideProvider(ImageStorage).useValue(storage).compile()
    app = moduleRef.createNestApplication()
    await app.init()
    prisma = moduleRef.get(PrismaService)
    const user = await moduleRef.get(UserFactory).makePrismaUser()
    userId = user.id.toString()
    token = moduleRef.get(JwtService).sign({ sub: userId })
  })

  afterAll(async () => { await app.close() })

  function authenticatedPost() {
    return request(app.getHttpServer()).post('/post').set('Authorization', `Bearer ${token}`)
  }

  test.each([undefined, 'Foto do dia'])('201 with descricao=%s', async (description) => {
    const upload = authenticatedPost()
    if (description !== undefined) upload.field('descricao', description)
    const response = await upload.attach('foto', png, 'foto.png').expect(201)
    const post = await prisma.post.findUniqueOrThrow({ where: { id: response.body.id } })
    expect(post.userId).toBe(userId)
    expect(post.description).toBe(description ?? null)
    expect(post.photoKey).toEqual(expect.any(String))
    expect(await storage.exists(post.photoKey)).toBe(true)
  })

  test('401 without a token', async () => {
    await request(app.getHttpServer()).post('/post').attach('foto', png, 'foto.png').expect(401)
  })

  test('400 without foto', async () => {
    await authenticatedPost().field('descricao', 'sem foto').expect(400)
  })

  test('400 with an unsupported image format', async () => {
    await authenticatedPost().attach('foto', Buffer.from('GIF89a'), 'foto.gif').expect(400)
  })

  test('400 when a PNG exceeds 5 MiB', async () => {
    const oversized = Buffer.alloc(5 * 1024 * 1024 + 1)
    png.copy(oversized)
    await authenticatedPost().attach('foto', oversized, 'foto.png').expect(400)
  })
})
