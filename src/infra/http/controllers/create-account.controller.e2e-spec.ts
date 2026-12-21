import { AppModule } from '@/infra/app.module'
import { PrismaService } from '@/infra/database/prisma/prisma.service'
import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'

describe('Create Account (E2E)', () => {
  let app: INestApplication
  let prisma: PrismaService

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleRef.createNestApplication()

    prisma = moduleRef.get(PrismaService)

    await app.init()
  })

  test('[POST] /user', async () => {
    const response = await request(app.getHttpServer()).post('/user').send({
      username: 'fernandopessoa',
      email: 'fernandopessoa@exemple.com',
      password: '123456!',
    })

    expect(response.statusCode).toBe(201)

    const userOnDataBase = await prisma.user.findUnique({
      where: {
        email: 'fernandopessoa@exemple.com',
      },
    })

    expect(userOnDataBase?.username).toBe('fernandopessoa')
  })

  test('rejects a password without a special character', async () => {
    await request(app.getHttpServer()).post('/user').send({
      username: 'anotheruser',
      email: 'another@example.com',
      password: 'abc123',
    }).expect(400)
  })
})
