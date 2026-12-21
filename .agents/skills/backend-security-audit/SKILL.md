---
name: backend-security-audit
description: Use antes do commit de uma mudança no backend da CT Junior para auditar fronteiras, ciclo de vida da mídia, autenticação, contrato HTTP e segredos.
---

# Backend Security Audit

Use `AGENTS.md` como referência. Revise o diff proposto para commit e os fluxos afetados. Marque cada item como verificado, pendente ou não aplicável, com evidência ou justificativa.

## Conferir persistência e storage

- [ ] Clientes, tipos e detalhes de R2 e Prisma ficam em `src/infra`. Casos de uso dependem de contratos; controllers não acessam esses clientes diretamente.
- [ ] Na substituição de mídia, a chave anterior deixa de ser referenciada antes da remoção do objeto antigo. Na exclusão, confira que o objeto sem referências também é removido.
- [ ] Testes cobrem falhas parciais: se a gravação falhar após o upload, há limpeza do novo objeto; se a remoção falhar, há recuperação. Repetir a limpeza não apaga mídia ainda em uso.

## Conferir autenticação e contrato HTTP

- [ ] Nas rotas protegidas, confirme a exigência de JWT válido. Verifique assinatura com chave pública, algoritmo restrito a RS256 e expiração. A chave privada fica restrita à emissão.
- [ ] Compare os testes HTTP com os casos aplicáveis: `400` para entrada inválida; `401` para autenticação ausente ou inválida; `403` para usuário autenticado sem permissão; `404` para recurso não encontrado; `409` para conflito de estado.
- [ ] Cada erro esperado tem resposta explícita. Respostas e logs não expõem tokens, credenciais, chaves privadas nem detalhes internos de persistência.
- [ ] Inspecione também arquivos novos, fixtures e exemplos de ambiente incluídos no commit. Registre a localização de eventuais segredos sem copiar seus valores.

## Verificar e emitir parecer

1. Execute `npm run check:architecture`, `npm run format:check`, `npm run lint` e `npm run typecheck`.
2. Execute os testes Vitest com `npm test` e a suíte HTTP com `npm run test:e2e` em PostgreSQL isolado.
3. Registre o resultado de cada gate. Para cada pendência, indique arquivo ou fluxo, risco e correção esperada. Emita `APROVADO` somente com todos os itens aplicáveis verificados e os gates aprovados.
