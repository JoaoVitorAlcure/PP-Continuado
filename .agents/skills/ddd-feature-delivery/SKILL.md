---
name: ddd-feature-delivery
description: Use ao entregar uma nova rota HTTP no backend da CT Junior, do contrato de domínio aos testes unitários e E2E.
---

# DDD Feature Delivery

Use `AGENTS.md` como referência para as fronteiras arquiteturais e os gates.

## Definir o contrato

1. Registre método, caminho, parâmetros, corpo, identidade exigida e regra de autorização.
2. Especifique o status e o corpo de sucesso. Para cada falha esperada, defina o erro e sua resposta HTTP.
3. Identifique uma rota semelhante. Reutilize seus padrões de registro, apresentação e teste.

## Implementar a fatia vertical

1. Modele novas invariantes em `src/domain/enterprise` apenas quando o comportamento exigir.
2. Em `src/domain/application/repositories`, reutilize o contrato abstrato ou acrescente a operação necessária. Use tipos de domínio.
3. Escreva o teste unitário do caso de uso com repositório em memória. Cubra sucesso, erros e efeitos persistidos; nas recusas, confirme que o estado foi preservado.
4. Implemente o caso de uso em `src/domain/application/use-cases` com `@Injectable()`. Receba o contrato abstrato, aplique as regras e retorne `Either` para falhas esperadas.
5. Em `src/infra`, adapte o repositório Prisma e o mapper ao contrato. Se houver mídia, persista a chave do objeto.
6. No controller em `src/infra`, valide a entrada com Zod, obtenha a identidade autenticada quando exigida e chame o caso de uso. Mapeie cada `Left` para o status definido.
7. Use o presenter para montar o corpo de sucesso. Para campos de mídia, converta a chave persistida em URL conforme a política de acesso do projeto. Preserve campos opcionais sem gerar URLs inválidas.
8. Documente no Swagger entrada, autenticação, saída do presenter e erros aplicáveis. Registre controller, caso de uso e adaptadores nos módulos correspondentes.

## Verificar a entrega

1. Exercite a rota por HTTP em teste E2E com PostgreSQL isolado. Confira status, corpo e efeito observável; para mídia, valide a URL retornada.
2. Cubra os erros relevantes pelo mesmo ponto de entrada, incluindo validação e autorização quando aplicáveis.
3. Execute os gates de `AGENTS.md`. Compare as respostas observadas com o contrato Swagger e registre falhas ou limitações.
