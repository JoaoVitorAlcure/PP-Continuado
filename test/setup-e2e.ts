import 'dotenv/config'

import { PrismaClient } from '@prisma/client'
import { generateKeyPairSync, randomUUID } from 'node:crypto'
import { execSync } from 'node:child_process'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})

process.env.JWT_PRIVATE_KEY = Buffer.from(privateKey).toString('base64')
process.env.JWT_PUBLIC_KEY = Buffer.from(publicKey).toString('base64')
process.env.R2_ACCOUNT_ID = 'test'
process.env.R2_ACCESS_KEY_ID = 'test'
process.env.R2_SECRET_ACCESS_KEY = 'test'
process.env.R2_BUCKET_NAME = 'test'
process.env.R2_PUBLIC_URL = 'https://images.test'

const schemaId = randomUUID()

function generateUniqueDatabaseURL(schemaId: string) {
  if (!process.env.DATABASE_URL) {
    throw new Error('Please provide a DATABASE_URL environment variable.')
  }

  const url = new URL(process.env.DATABASE_URL)

  url.searchParams.set('schema', schemaId)

  return url.toString()
}

const databaseURL = generateUniqueDatabaseURL(schemaId)
process.env.DATABASE_URL = databaseURL

beforeAll(async () => {
  execSync('npx prisma migrate deploy', { stdio: 'ignore' })
})

afterAll(async () => {
  const pool = new Pool({ connectionString: databaseURL })

  const prisma = new PrismaClient({
    adapter: new PrismaPg(pool, { schema: schemaId }),
  })

  await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaId}" CASCADE`)
  await prisma.$disconnect()
})
