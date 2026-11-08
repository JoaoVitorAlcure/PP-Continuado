# Guia-base da Capacitação Continuada de Backend

Este documento organiza a progressão que será convertida posteriormente no PDF oficial. Ele não define datas, formato de entrega ou rubrica final.

## 1. Objetivo

Partir da API de e-mails já desenvolvida em Fastify, compreender sua implementação NestJS de referência e transformá-la no Instagram da CT.

Ao final, o trainee deve conseguir:

- explicar módulos, providers, controllers, guards, pipes e injeção de dependência no NestJS;
- separar domínio, aplicação e infraestrutura;
- implementar casos de uso com `Either`, repositórios abstratos e testes em memória;
- integrar Prisma, Zod, autenticação e testes E2E;
- orquestrar agentes apenas quando houver trabalho independente;
- extrair uma skill de um fluxo realmente recorrente;
- acompanhar contexto, tentativas e uso de tokens sem sacrificar qualidade;
- defender todas as decisões e todo código entregue.

## 2. Escopo arquitetural

O curso cobre Clean Architecture e fundamentos táticos de DDD. Não pretende cobrir integralmente DDD estratégico.

```text
infra -> domain/application -> domain/enterprise -> core
```

### Core e enterprise

São TypeScript puro. Não importam NestJS, Prisma ou infraestrutura.

### Application

Contém casos de uso e contratos abstratos. Os casos de uso usam `@Injectable()` de `@nestjs/common` como convenção da CT Junior. Essa é a única dependência de framework permitida nessa camada.

O decorator integra o caso de uso ao container do NestJS; regras de HTTP, DTOs de transporte, Prisma e exceções HTTP continuam proibidos.

### Infra

Contém módulos NestJS, controllers, guards, pipes, presenters, Prisma, mappers, criptografia e integrações externas.

## 3. O que muda do Fastify para o NestJS

| Fastify                  | NestJS no template           |
| ------------------------ | ---------------------------- |
| Registro manual de rotas | Controllers e decorators     |
| Factories manuais        | Providers e container de DI  |
| Hooks/middlewares        | Guards, pipes e interceptors |
| Zod dentro do handler    | ZodValidationPipe            |
| Composição manual        | Módulos NestJS               |

NestJS não substitui a arquitetura. Ele é a tecnologia externa que conecta HTTP, autenticação e providers aos casos de uso.

## 4. Transformação de domínio

O exercício não é renomear arquivos. E-mail e post possuem relações e regras diferentes.

| Email da CT                          | Instagram da CT             | Decisão necessária              |
| ------------------------------------ | --------------------------- | ------------------------------- |
| `User.name`                          | `User.username`             | Username passa a ser único      |
| `Email` com remetente e destinatário | `Post` com autor            | Remover relação de destinatário |
| `isSeen`                             | Não existe                  | Remover regra de leitura        |
| Excluir apenas e-mail não lido       | Excluir apenas post próprio | Nova regra de autorização       |
| Listar recebidos                     | Feed global                 | Nova consulta e presenter       |
| Listar enviados                      | Meus posts                  | Consulta por autoria            |

Antes de implementar, o trainee deve produzir:

1. mapa das rotas antigas e novas;
2. modelo `User`/`Post` e suas relações;
3. lista de regras de negócio e erros;
4. plano de migração por fatias verticais.

O PDF oficial definirá os paths e payloads finais corrigidos. Ele deve usar `401` para autenticação inválida e `403` para usuário autenticado sem permissão.

## 5. Progressão prática

### Fase 0 - Baseline executável

- Subir PostgreSQL.
- Executar typecheck, testes unitários e E2E.
- Percorrer uma requisição da rota até o banco e de volta ao presenter.
- Identificar um caso de uso, um contrato abstrato e uma implementação Prisma.

Critério de saída: explicar a arquitetura do sistema de e-mails sem alterar o domínio.

### Fase 1 - Modelagem

- Definir `User` e `Post`.
- Definir unicidade de e-mail e username.
- Definir autoria, edição e exclusão.
- Definir contratos de resposta do feed e do perfil.
- Planejar a migração do schema Prisma.

Critério de saída: modelo e regras aprovados antes da implementação.

### Fase 2 - NestJS e aplicação

- Adaptar cadastro e autenticação.
- Implementar criar e listar posts.
- Implementar editar e excluir posts próprios.
- Implementar listagem de posts do usuário.
- Persistir apenas as chaves das imagens de perfil e dos posts.
- Implementar o adapter Cloudflare R2 em `infra` e a geração de URL pré-assinada.
- Fazer o cliente enviar o arquivo diretamente ao bucket, sem `multipart/form-data` no backend.

Cada feature deve seguir: teste unitário -> caso de uso -> Prisma -> controller -> E2E.

### Fase 3 - Contrato e documentação

- Corrigir semântica de status HTTP.
- Aplicar Zod a body, params e query.
- Configurar Swagger em `/docs`.
- Documentar Bearer Auth, entradas e respostas.
- Documentar o fluxo de upload direto e os contratos baseados em `imageKey`.
- Verificar o contrato com o front-end.

### Fase 4 - Harness

1. Executar o mesmo fluxo em duas features pequenas com um único agente.
2. Registrar contexto, tentativas, gates e tokens observáveis.
3. Identificar o que realmente se repetiu nas duas execuções.
4. Avaliar a skill fornecida ou extrair outra skill curta em `.agents/skills`.
5. Validar a skill e invocá-la explicitamente em uma feature nova.
6. Testar também se a descrição aciona a skill sem citar seu nome.
7. Usar Developer + Reviewer em uma tarefa delimitada.
8. Comparar correção, retrabalho, tempo e tokens com o fluxo de agente único.

### Fase 5 - Defesa

- Demonstrar a API e os testes.
- Explicar uma decisão de domínio e uma decisão de infraestrutura.
- Apresentar um erro ou proposta inadequada da IA e como foi detectada.
- Explicar por que houve ou não delegação para subagentes.

## 6. Harness básico

O harness possui cinco partes:

1. **Contexto:** requisitos, regras canônicas e arquivos relevantes.
2. **Procedimento:** skill para um fluxo repetível.
3. **Execução:** agente único ou subagentes com escopo delimitado.
4. **Verificação:** typecheck, testes, revisão e evidências.
5. **Observabilidade:** tentativas, agentes, duração e tokens disponíveis.

Multiagentes são reservados para trabalhos independentes. Etapas sequenciais e alterações concorrentes nos mesmos arquivos ficam com um agente.

Uma skill não é um resumo da conversa. O trainee deve:

1. observar um padrão em tarefas reais;
2. separar decisão local de regra reutilizável;
3. escrever gatilho e procedimento concisos;
4. validar o `SKILL.md`;
5. instalar a skill em um diretório descoberto pelo harness;
6. testar acionamento explícito, implícito e um caso que não deve acioná-la;
7. revisar a skill como instrução privilegiada.

## 7. Gestão de tokens

O trainee deve registrar, quando disponível:

- orçamento inicial;
- contexto fornecido;
- quantidade e função dos agentes;
- tokens de entrada, saída e cache apresentados pela ferramenta;
- número de tentativas;
- gates e resultado final.

Token baixo não compensa código incorreto. A avaliação compara consumo com qualidade, cobertura, tempo e retrabalho.

## 8. Rocketseat como apoio

Os módulos 4 (DDD no Node.js) e 5 (NestJS) são referências, não uma barreira integral antes do projeto.

As aulas devem ser indicadas por fase:

- modelagem, entidades, value objects, `Either` e testes antes das Fases 1 e 2;
- módulos, DI, controllers, autenticação, Prisma e testes E2E durante as Fases 2 e 3;
- conteúdos avançados somente quando a feature exigir.

O desafio FastFeet é opcional, pois o Instagram já cumpre o papel de desafio integrador.

## 9. Gates da base

```bash
npm run check:architecture
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

O Swagger deve permanecer ausente no ponto inicial para ser implementado e verificado na Fase 3.

## 10. Decisões reservadas ao PDF

O PDF final ainda deverá fixar:

- rotas, payloads e respostas do Instagram;
- requisitos funcionais e regras de negócio numeradas;
- cronograma e entregáveis;
- critérios de avaliação por fase;
- evidências obrigatórias do harness;
- política explícita de uso de IA;
- formato da apresentação e defesa técnica.
