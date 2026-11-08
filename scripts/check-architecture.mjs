import { readdir, readFile } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'

const projectRoot = process.cwd()
const srcRoot = join(projectRoot, 'src')
const violations = []

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(entry => {
      const path = join(directory, entry.name)
      return entry.isDirectory() ? listFiles(path) : [path]
    }),
  )

  return nested.flat()
}

function report(file, message) {
  violations.push(`${relative(projectRoot, file)}: ${message}`)
}

function importsFrom(source, packageName) {
  const pattern = new RegExp(`from\\s+['\"]${packageName.replace('/', '\\/')}[^'\"]*['\"]`)
  return pattern.test(source)
}

const files = (await listFiles(srcRoot)).filter(file => extname(file) === '.ts')

for (const file of files) {
  const source = await readFile(file, 'utf8')
  const path = relative(srcRoot, file)
  const fileName = path.split('/').at(-1)

  if (/[A-Z]/.test(fileName)) {
    report(file, 'file names must use kebab-case')
  }

  const isPureLayer = path.startsWith('core/') || path.startsWith('domain/enterprise/')
  if (isPureLayer) {
    if (importsFrom(source, '@nestjs/') || importsFrom(source, '@prisma/')) {
      report(file, 'core and enterprise cannot import NestJS or Prisma')
    }
    if (/from\s+['\"]@\/infra/.test(source)) {
      report(file, 'core and enterprise cannot import infrastructure')
    }
  }

  if (path.startsWith('domain/application/')) {
    if (importsFrom(source, '@prisma/') || /from\s+['\"]@\/infra/.test(source)) {
      report(file, 'application cannot import Prisma or infrastructure')
    }

    for (const match of source.matchAll(/import\s+\{([^}]+)\}\s+from\s+['\"]@nestjs\/common['\"]/g)) {
      const imports = match[1].split(',').map(value => value.trim()).filter(Boolean)
      if (imports.some(value => value !== 'Injectable')) {
        report(file, 'application may import only Injectable from @nestjs/common')
      }
    }

    if (importsFrom(source, '@nestjs/') && !/from\s+['\"]@nestjs\/common['\"]/.test(source)) {
      report(file, 'application may use NestJS only through Injectable from @nestjs/common')
    }
  }

  const isUseCase =
    path.startsWith('domain/application/use-cases/') &&
    !path.includes('/errors/') &&
    !path.endsWith('.spec.ts')

  if (isUseCase) {
    if (!/import\s+\{\s*Injectable\s*\}\s+from\s+['\"]@nestjs\/common['\"]/.test(source)) {
      report(file, 'use cases must import Injectable from @nestjs/common')
    }

    if (!/@Injectable\(\)/.test(source)) {
      report(file, 'use cases must use the @Injectable() decorator')
    }
  }

  if (path.includes('/controllers/') && importsFrom(source, '@prisma/')) {
    report(file, 'controllers cannot import Prisma')
  }
}

if (violations.length > 0) {
  console.error('Architecture violations:')
  for (const violation of violations) console.error(`- ${violation}`)
  process.exit(1)
}

console.log('Architecture checks passed.')
