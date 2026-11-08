---
name: ct-backend-workflow
description: Implement and review backend features in the CT Junior NestJS template using its Clean Architecture boundaries, tactical DDD conventions, Prisma, Zod, Vitest, and required quality gates. Use when creating or changing entities, use cases, repositories, controllers, presenters, authentication, or tests in this repository.
---

# CT Backend Workflow

Read `AGENTS.md` before editing. Treat it as the canonical source for architecture, agent orchestration, and token-management rules.

## Prepare the task

1. State the expected behavior and acceptance criteria.
2. Identify the affected layers and files.
3. Inspect one existing vertical slice with similar behavior.
4. Prefer one agent. Delegate only independent, bounded work.

## Implement a vertical slice

Follow this order when the steps apply:

1. Update an entity or value object in `src/domain/enterprise`.
2. Update the abstract repository contract in `src/domain/application/repositories`.
3. Write the use-case test with an in-memory repository.
4. Implement the `@Injectable()` use case returning `Either` for expected failures.
5. Update Prisma schema, mapper, and concrete repository.
6. Implement Zod validation, controller, HTTP error mapping, and presenter.
7. Register providers and controllers in NestJS modules.
8. Add E2E coverage for the success path and relevant errors.

## Enforce CT boundaries

- Keep `src/core` and `src/domain/enterprise` free of NestJS, Prisma, and infrastructure imports.
- Allow `@Injectable()` from `@nestjs/common` in application use cases as the CT standard.
- Do not use any other NestJS or HTTP concern in a use case.
- Do not access Prisma from controllers or use cases.
- Use `401` for failed authentication and `403` for authenticated users without permission.
- Use English identifiers and `kebab-case` file names.

## Verify

Run:

```bash
npm run check:architecture
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

Report which gates passed, which could not run, and the reason. Do not claim completion from code inspection alone.

## Review

Check the diff against the acceptance criteria, then inspect:

1. dependency direction;
2. business-error typing;
3. input validation and HTTP semantics;
4. unit and E2E coverage;
5. unnecessary context, retries, or agent delegation.

Return `APROVADO` only when the implementation and required evidence agree.
