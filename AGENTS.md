# Protocolo de Engenharia e Harness - CT Junior

Este arquivo é a fonte principal de instruções para pessoas e agentes que trabalham neste template. O objetivo é produzir código compreendido pelo trainee, verificável por testes e compatível com a arquitetura adotada pela CT Junior.

## 1. Fronteiras arquiteturais

O projeto usa Clean Architecture e fundamentos táticos de DDD.

```text
infra -> application -> enterprise -> core

```

Regras obrigatórias:

1. `src/core` e `src/domain/enterprise` são TypeScript puro. Não importam NestJS, Prisma nem `src/infra`.
2. `src/domain/application` não importa Prisma, HTTP ou `src/infra`.
3. Os casos de uso em `src/domain/application/use-cases` usam `@Injectable()` de `@nestjs/common`. Esta é uma convenção institucional da CT Junior para integração com o container do NestJS.
4. Fora de `@Injectable()`, casos de uso não usam recursos do NestJS: não lançam exceções HTTP, não recebem DTOs HTTP e não acessam decorators de request.
5. Erros de negócio esperados retornam `Either<Error, Success>`.
6. Controllers validam entrada, chamam um caso de uso e traduzem erros de aplicação para HTTP.
7. Controllers não acessam Prisma diretamente.
8. Testes unitários de casos de uso usam repositórios em memória.
9. Arquivos, classes e identificadores de código usam inglês; arquivos seguem `kebab-case`.

## 2. Fluxo padrão de implementação

Trabalhe por fatia vertical e nesta ordem:

1. Especificar comportamento, entradas, saídas e erros.
2. Modelar ou alterar entidade/value object quando houver regra de domínio.
3. Atualizar o contrato abstrato do repositório.
4. Escrever teste unitário e caso de uso.
5. Implementar mapper e repositório Prisma.
6. Implementar controller, validação Zod e presenter.
7. Registrar providers e controllers nos módulos NestJS.
8. Escrever testes E2E para o caminho feliz e erros relevantes.
9. Executar os gates do projeto.

Não faça renomeação mecânica de `Email` para `Post` sem revisar relações e invariantes. O sistema de e-mails é referência arquitetural; o Instagram possui outro domínio.

## 3. Uso de agentes

Use um único agente por padrão. Delegue apenas quando houver tarefas independentes e delimitadas.

Exemplos adequados para subagentes:

* um agente levanta impactos no domínio enquanto outro levanta impactos no contrato HTTP;
* um agente implementa e outro revisa o diff concluído;
* agentes analisam conjuntos diferentes de testes sem editar os mesmos arquivos.

Evite subagentes quando:

* a próxima etapa depende diretamente da anterior;
* a tarefa é curta;
* dois agentes precisariam alterar os mesmos arquivos;
* a delegação custaria mais contexto do que o trabalho principal.

### Developer Agent

* Receber tarefa, escopo, arquivos esperados e critérios de aceitação.
* Produzir um plano curto antes de editar.
* Implementar a menor fatia completa.
* Entregar diff e evidências dos testes.

### Reviewer Agent

* Receber o diff, os requisitos e os resultados dos gates.
* Não reimplementar a feature durante a primeira revisão.
* Verificar fronteiras, regras de negócio, testes e contrato HTTP.
* Emitir `APROVADO` ou uma lista priorizada de ajustes com evidências.

## 4. Gestão de contexto e tokens

Antes de uma tarefa assistida, registre:

* objetivo e critério de aceite;
* arquivos que podem ser alterados;
* documentos realmente necessários;
* decisão de usar um ou mais agentes;
* orçamento de tokens, quando a ferramenta permitir defini-lo.

Depois da tarefa, registre:

* agentes usados e justificativa;
* tentativas/retrabalho;
* uso de tokens observado, quando disponível;
* gates executados;
* decisão humana que não poderia ser delegada.

O objetivo não é minimizar tokens a qualquer custo. Compare consumo com correção, cobertura, tempo e retrabalho.

## 5. Skills

Skills encapsulam fluxos repetíveis, não conversas completas.

Ao criar ou atualizar uma skill:

1. Extrair apenas invariantes e passos que se repetiram em mais de uma tarefa.
2. Definir claramente quando a skill deve ser acionada.
3. Evitar duplicar conteúdo que já possui uma fonte canônica no repositório.
4. Validar o `SKILL.md`.
5. Testar a skill em uma tarefa nova antes de adotá-la como padrão.
6. Revisar scripts e instruções como código privilegiado.

A skill deste template está em `.agents/skills/ct-backend-workflow/SKILL.md`.

## 6. Gates

Antes de concluir uma mudança:

```bash
npm run check:architecture
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e

```

O E2E requer PostgreSQL disponível. Se um gate não puder ser executado, declare a limitação; não reporte aprovação completa.

## 7. Convenções operacionais adicionais

* Contrato HTTP e erros: mapear cada `Left` de `Either` para status HTTP explícito e formato de resposta consistente sem vazar detalhes internos.
* Migrações e ambiente: isolar banco de testes E2E, criar migração apenas quando o schema exigir e declarar limitação se Docker ou PostgreSQL estiverem indisponíveis.
* Escopo mínimo de log: em tarefas pequenas, manter o registro pós-tarefa em resumo curto de até 3 linhas.
* Alinhamento do projeto: adaptar o template NestJS e DDD para o domínio do Instagram conforme o guia e o Figma sem alterar as regras base da CT Junior.
* Fallback de skill: se `.agents/skills/ct-backend-workflow/SKILL.md` não existir no branch, seguir este `AGENTS.md` e registrar a ausência.