import { AppModule } from '@/infra/app.module'
import { DataBaseModule } from '@/infra/database/database.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { INestApplication } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import { UserFactory } from 'test/factories/make-user'
import request from 'supertest'
import { ImageStorage } from '@/domain/application/storage/image-storage'
import { InMemoryImageStorage } from 'test/storage/in-memory-image-storage'

describe('Image uploads (E2E)', () => {
  const storage = new InMemoryImageStorage()
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL1sAAAAASUVORK5CYII=',
    'base64',
  )
  let app: INestApplication
  let prisma: PrismaService
  let userFactory: UserFactory
  let jwt: JwtService

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DataBaseModule],
      providers: [UserFactory],
    })
      .overrideProvider(ImageStorage)
      .useValue(storage)
      .compile()

    app = moduleRef.createNestApplication()

    prisma = moduleRef.get(PrismaService)
    userFactory = moduleRef.get(UserFactory)
    jwt = moduleRef.get(JwtService)

    await app.init()
  })

  test('[PATCH] /user', async () => {
    storage.completeUpload('users/old-profile.png')
    const user = await userFactory.makePrismaUser({
      profileImage: 'users/old-profile.png',
    })

    const accessToken = jwt.sign({ sub: user.id.toString() })

    const response = await request(app.getHttpServer())
      .patch('/user')
      .set('Authorization', `Bearer ${accessToken}`)
      .attach('foto', png, 'foto.png')

    expect(response.statusCode).toBe(204)

    const userOnDatabase = await prisma.user.findUnique({
      where: {
        id: user.id.toString(),
      },
    })

    expect(storage.items.has(userOnDatabase!.profileImage!)).toBe(true)
    expect(storage.items.has('users/old-profile.png')).toBe(false)
  })

  test('rejects a mislabeled profile photo', async () => {
    const user = await userFactory.makePrismaUser()
    const token = jwt.sign({ sub: user.id.toString() })
    await request(app.getHttpServer())
      .patch('/user')
      .set('Authorization', `Bearer ${token}`)
      .attach('foto', Buffer.from('text'), 'foto.png')
      .expect(400)
  })
})
