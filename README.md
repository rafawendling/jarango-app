# Jarangonhonha — app do time

App do Jarangonhonha (futebol de **segunda e sábado**, **Amarelo × Preto**): estatísticas, lançamento de jogos,
acesso individual dos jogadores, sorteio equilibrado dos times, votação depois do jogo, avaliação de atributos,
cards no estilo FIFA e o card do craque da rodada.

É uma cópia independente do app do MVMF (Menos Velozes Mais Furiosos): repositório, Worker e banco próprios.
Nada é compartilhado entre os dois.

Roda de graça na Cloudflare: **Workers** (site + API) e **D1** (banco `jarango`).

## Publicar (uma vez só)

1. Cloudflare → **Workers & Pages → Create → Import a repository** → escolha `rafawendling/jarango-app`.
   - Project name: `jarango-app` · Build command: *(vazio)* · Deploy command: `npx wrangler deploy`
2. Depois do primeiro deploy, em **jarango-app → Settings → Variables and Secrets**:
   - `ADMIN_CELULARES` (Secret): o seu celular com DDD, só números. Ex.: `51999998888`
   - `SEGREDO` (Secret): uma frase qualquer, longa, que ninguém saiba (diferente da do MVMF)
3. Abra `https://jarango-app.rafawendling.workers.dev`, toque em **Entrar**, digite o seu celular,
   escolha o seu nome na lista e crie o seu PIN. Você entra como administrador.

O banco `jarango` já foi criado com as tabelas e os 70 jogadores do site de 2026 (os "Enx" como enxertos).
Os jogos de 2026 entram depois, a partir da planilha.

## Diferenças em relação ao MVMF

- Times: **Amarelo × Preto** (no MVMF, Azul × Verde).
- Convidados se chamam **enxertos**.
- Dias de jogo configuráveis (Administração → Configurações → Dias de jogo). Hoje: segunda e sábado.
  O sorteio sugere o próximo dia de jogo.
- Visual: escudo do Jarango, cores da camisa amarela (amarelo, verde e preto). Card padrão com as faixas
  escorrendo da camisa; card destaque "noite dourada"; craque da rodada metalizado em amarelo ou preto.

## Como funciona o acesso

- O administrador cadastra o celular de cada jogador (Administração → Jogadores).
- No primeiro acesso o jogador digita o celular e cria um PIN de 4 números; o acesso fica **pendente**.
- O administrador aprova em Administração → Acessos. Depois disso o celular fica conectado por 180 dias.
- Esqueceu o PIN ou trocou de celular: **Resetar PIN**. 5 PINs errados travam o acesso por 15 minutos.

## Desenvolvimento

```bash
npm test               # testes da API com banco simulado (Node 22+), usando os dados de exemplo de test/fixtures
npm run local          # app em http://localhost:8787 com os jogadores do Jarango (admin: 51 99999-0000)
EXEMPLO=1 npm run local  # o mesmo, com 28 jogos de exemplo para ver estatísticas e cards
```

Estrutura:

```
src/index.js            API (Worker)        src/nota.js   nota geral e craque
public/                 app (HTML, CSS, JS) — estatisticas.js, lancar.js, sorteio.js, votar.js, cards.js, app.js
migrations/             esquema e dados do banco D1
test/                   testes, servidor local e dados de exemplo (fixtures)
```

Novas tabelas ou colunas: crie `migrations/000N_descricao.sql` e aplique com
`npx wrangler d1 migrations apply jarango --remote`.
