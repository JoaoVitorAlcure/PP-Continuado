# Briefs de Trabalho para o Harness

Estes modelos ajudam a delimitar tarefas. Eles não substituem `AGENTS.md`, a leitura do código nem a revisão humana.

## 1. Brief mínimo

```markdown
Objetivo:
Comportamento observável esperado:
Regras e erros:
Arquivos/camadas permitidos:
Arquivos que não devem mudar:
Testes de aceitação:
Gates obrigatórios:
Orçamento de tokens, se disponível:
```

## 2. Implementar uma fatia vertical

```markdown
Implemente [feature] seguindo AGENTS.md e a skill ct-backend-workflow.

Requisitos:

- [regra 1]
- [regra 2]
- [erro esperado]

Entregue uma fatia completa quando aplicável: entidade/VO, contrato de repositório, teste unitário, caso de uso, Prisma/mapper, controller/Zod/presenter e E2E.

Antes de editar, mostre um plano curto e cite o padrão existente usado como referência. Ao concluir, informe o diff e os resultados dos gates.
```

## 3. Implementar caso de uso

```markdown
Crie [UseCase] em domain/application/use-cases.

- Use @Injectable() conforme o padrão CT Junior.
- Não use Prisma, HTTP, DTOs de transporte ou outras APIs NestJS.
- Retorne Either para os erros esperados.
- Escreva primeiro os testes com repositórios em memória.
- Cubra sucesso e cada erro de negócio.
```

## 4. Implementar entrega HTTP

```markdown
Exponha [UseCase] em [METHOD /path].

- Valide body, params e query necessários com ZodValidationPipe.
- Extraia o usuário autenticado pelo mecanismo existente.
- Mapeie todos os Left para status semânticos.
- Use 401 para autenticação ausente/inválida e 403 para falta de permissão.
- Use/crie presenter quando houver resposta.
- Registre controller e provider no módulo.
- Adicione E2E de sucesso e erros relevantes.
```

## 5. Revisão independente

```markdown
Revise o diff contra os requisitos e AGENTS.md. Não edite na primeira passagem.

Verifique:

1. direção das dependências;
2. uso exclusivo de @Injectable nos casos de uso;
3. regras e erros com Either;
4. validação e semântica HTTP;
5. testes unitários e E2E;
6. nomes em inglês e arquivos em kebab-case;
7. evidência dos gates.

Retorne APROVADO ou ajustes priorizados com arquivo e motivo.
```

## 6. Extrair uma skill de uma conversa

```markdown
Analise a conversa e os artefatos da tarefa. Não copie a conversa inteira.

Extraia somente:

- fluxo que se repetirá;
- conhecimento específico que não é óbvio;
- gatilhos claros de uso;
- verificações determinísticas;
- referências ou scripts realmente necessários.

Separe decisões locais da feature. Produza uma proposta de skill concisa, valide o SKILL.md e teste em uma tarefa nova antes de adotá-la.
```

## 7. Registro pós-tarefa

```markdown
Resultado:
Gates executados:
Agentes usados e justificativa:
Contexto fornecido:
Tokens observados:
Tentativas/retrabalho:
Decisões humanas:
O que merece virar skill:
O que foi específico desta tarefa:
```
