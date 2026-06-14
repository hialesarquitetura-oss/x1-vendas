@AGENTS.md

# Sistema de Performance de Vendas X1

App web mobile-first para gestão de performance do time de vendas X1 (Meta Ads → WhatsApp → nutracêuticos).

## Stack

- **Framework:** Next.js 16 (App Router)
- **Linguagem:** JavaScript (sem TypeScript)
- **Estilo:** Tailwind CSS v4
- **Lint:** ESLint
- **Banco de dados:** Supabase (integrado na Fase 2)
- **Auth:** Supabase Auth (integrado na Fase 3)
- **Deploy:** Vercel
- **Versionamento:** Git + GitHub

## Comandos

```bash
npm run dev      # inicia o servidor de desenvolvimento em localhost:3000
npm run build    # compila para produção (usar para checar erros antes do deploy)
npm run start    # inicia o servidor de produção (após o build)
npm run lint     # roda o ESLint
```

## Estrutura de pastas (planejada)

```
app/
  (auth)/          # grupo de rotas: login
  (vendedor)/      # grupo de rotas: painel do vendedor
  (gestor)/        # grupo de rotas: painel do gestor
  layout.js        # layout raiz
  page.js          # página inicial (redireciona conforme perfil)
components/
  ui/              # componentes reutilizáveis (botões, cards, inputs)
  vendedor/        # componentes do painel vendedor
  gestor/          # componentes do painel gestor
lib/
  supabase.js      # cliente Supabase (criado na Fase 2)
  auth.js          # helpers de autenticação (criado na Fase 3)
```

## Perfis de acesso

- **Vendedor** (Rian, Caio, Maike): vê só os próprios dados — metas, indicadores, jornada, atendimentos, chips (somente leitura)
- **Gestor** (Hiales): vê o time inteiro — resumo, cartões por vendedor, definir metas, gerenciar chips, relatórios

## Variáveis de ambiente necessárias

Criar o arquivo `.env.local` na raiz com estas variáveis (nunca commitar este arquivo):

```
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Regra: nenhuma variável sensível usa prefixo `NEXT_PUBLIC_`.

## Segurança

- Segredos APENAS em variáveis de ambiente
- `.env` e `.env.local` já estão no `.gitignore`
- Nunca commitar credenciais no código

## Regras de trabalho

1. Mostrar o PLANO e aguardar aprovação antes de construir qualquer coisa
2. Uma fase por vez — só avançar com aprovação explícita do Hiales
3. Um commit por mudança relevante aprovada — mensagem clara (feat/fix/refactor/chore)
4. Nunca dar `git push` sem o Hiales revisar
5. Explicar tudo em português simples
6. Quando der erro: explicar antes de corrigir
7. Design mobile-first — testar no celular desde o início
8. Fazer uma mudança por vez — não alterar o que não foi pedido

## Fases do projeto

| Fase | Descrição | Status |
|------|-----------|--------|
| 0 | Fundação: Next.js + Git + CLAUDE.md | ✅ Em andamento |
| 1 | Visual sem dados: telas com dados de exemplo | ⏳ Pendente |
| 2 | Supabase: banco de dados e conexão segura | ⏳ Pendente |
| 3 | Login de verdade: autenticação por perfil | ⏳ Pendente |
| 4 | Ligar tudo: CRUD completo no banco | ⏳ Pendente |
| 5 | Relatórios: gráficos semanais e mensais | ⏳ Pendente |
| 6 | Deploy: Vercel com variáveis de ambiente | ⏳ Pendente |

## Estrutura do banco de dados (Supabase — Fase 2)

```
vendedores:   id, nome, email, perfil (gestor/vendedor), ativo
metas:        id, id_vendedor, meta_valor_dia, meta_leads_dia, hora_inicio, hora_fim
atendimentos: id, id_vendedor, data, hora, canal (ligacao/chat), duracao_min, virou_venda, valor_venda
jornadas:     id, id_vendedor, data, hora_inicio, hora_fim
chips:        id, id_vendedor, aparelho (1/2), tipo (ativo/contingencia), numero, status (ok/aquecendo/reserva/banido), observacao
```
