# Email da CT Junior - Base NestJS para Capacitação Continuada

Este repositório é a base técnica da capacitação continuada de Backend da CT Junior. Ele apresenta uma API de e-mails em NestJS para que trainees que já construíram a versão Fastify estudem a arquitetura e, depois, transformem o domínio no Instagram da CT.

O foco é aprender NestJS, Clean Architecture, fundamentos táticos de DDD, testes e uso supervisionado de um harness de IA. Este repositório não é o enunciado final da atividade.

## Fontes de trabalho

- `AGENTS.md`: regras canônicas de arquitetura, agentes e gestão de contexto.
- `docs/GUIA_CAPACITACAO.md`: progressão pedagógica e transformação Email -> Instagram.
- `.agents/skills/ct-backend-workflow/SKILL.md`: workflow executável para implementação e revisão.
- `.airules`: adaptador resumido para ferramentas que consumam esse arquivo.
- `docs/PROMPT_RECIPES.md`: briefs de tarefa e registros do harness.

## Arquitetura

```text
src/
├── core/                    # Entity, UniqueEntityID, Either e erros-base
├── domain/
│   ├── enterprise/          # Entidades e value objects puros
│   └── application/         # Casos de uso e contratos abstratos
└── infra/                   # NestJS, HTTP, autenticação, Prisma e criptografia
```

Convenções principais:

1. `core` e `domain/enterprise` não dependem de frameworks.
2. Casos de uso em `domain/application` usam `@Injectable()` como padrão da CT Junior, mas não conhecem HTTP, Prisma nem `infra`.
3. Erros esperados retornam `Either`; controllers os traduzem para HTTP.
4. Testes unitários usam repositórios em memória; testes E2E usam PostgreSQL.

## Stack

- NestJS e TypeScript
- Prisma ORM e PostgreSQL
- Zod
- Vitest e Supertest
- Argon2
- Passport JWT com RS256

## Preparação

Requisitos: Node.js 20.19+, 22.12+ ou 24+, npm, Docker e Docker Compose.

```bash
npm install
cp .env.example .env
docker compose up -d
npx prisma migrate dev
npm run start:dev
```

Preencha `JWT_PRIVATE_KEY` e `JWT_PUBLIC_KEY` com um par RSA válido codificado em base64. Os testes E2E geram um par temporário e não dependem das chaves de desenvolvimento.

## Gates

```bash
npm run check:architecture
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

`npm run test:e2e` requer o PostgreSQL do `docker-compose.yml` disponível.

## API de referência

| Método | Rota           | Descrição                         | Acesso      |
| ------ | -------------- | --------------------------------- | ----------- |
| POST   | `/user`        | Criar usuário                     | Público     |
| POST   | `/login`       | Autenticar                        | Público     |
| GET    | `/my-emails`   | Listar recebidos                  | Autenticado |
| GET    | `/sent-emails` | Listar enviados                   | Autenticado |
| POST   | `/email`       | Enviar e-mail                     | Autenticado |
| GET    | `/email/:id`   | Ler e-mail permitido              | Autenticado |
| DELETE | `/email/:id`   | Excluir e-mail enviado e não lido | Autenticado |
| PATCH  | `/my-name`     | Alterar nome                      | Autenticado |
| PATCH  | `/my-image`    | Salvar chave da foto              | Autenticado |

## Swagger

O pacote `@nestjs/swagger` permanece instalado, mas o bootstrap não configura a documentação. Implementar `/docs`, Bearer Auth, schemas de entrada e respostas faz parte da capacitação; apenas abrir a UI não conclui a atividade.

## Armazenamento de imagens

O banco deve guardar a `key` da imagem no Cloudflare R2, nunca uma URL enviada pelo cliente nem o arquivo binário. A rota `PATCH /my-image` recebe `profileImageKey`; a URL pública é derivada apenas na apresentação da resposta.

O template fornece o contrato `ImageStorage` e uma implementação em memória para testes. O consultor deve criar o adapter R2 em `infra`, registrá-lo em um módulo NestJS e implementar a geração de URL pré-assinada. O cliente envia o arquivo diretamente ao bucket; não há upload `multipart/form-data` pelo backend.

## Papel do template

O código de e-mails demonstra o modelo arquitetural. Durante a capacitação, ele deverá ser transformado no Instagram da CT por meio de uma nova modelagem de `User` e `Post`, preservando o contrato de rotas que será definido no PDF da atividade.
