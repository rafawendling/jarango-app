# Notas para quem mexer neste repositório

App do **Jarangonhonha** (Amarelo × Preto, jogos de segunda e sábado). Cópia independente do app do MVMF:
repositório, Worker (`jarango-app`) e banco D1 (`jarango`) próprios — nunca apontar para os recursos do MVMF.
Convidados se chamam **enxertos** nos textos (`tipo = 'Enxerto'`); colunas/configs antigas mantêm o nome
(`card_convidado`, `dividir_convidados`). Dias de jogo na config `dias_jogo` (texto "1,6"; 0 = domingo).
Testes usam os dados de exemplo de `test/fixtures` no lugar das migrações 0002–0005.

- App em português (pt-BR): textos, nomes de variáveis, rotas e tabelas em português.
- Sem dependências npm em produção: Worker em JS puro (`src/index.js`), front-end em JS clássico sem build (`public/js`).
  Os três scripts do front compartilham o escopo global (`$`, `esc`, `S`, `LC`, `API`).
- Banco: Cloudflare D1 `jarango` (id em `wrangler.jsonc`). Plano gratuito: até 50 consultas por requisição e
  100 parâmetros por consulta — para gravar listas use `json_each(?)` com um JSON, como em `adminSalvarJogo`.
- Mudanças no banco = nova migração em `migrations/` + `npx wrangler d1 migrations apply jarango --remote`.
- Regras de negócio que o grupo definiu:
  - Jogos de linha e jogos no gol são contados separadamente; rankings de jogadores usam só jogos na linha.
  - Mínimo de presença (config `min_presenca`, padrão 30%) vale para todos os rankings; quem não atinge vai para o fim em cinza.
  - Gol contra sempre tem autor (linha do jogador que fez). Placar = gols do time + gols contra do adversário.
  - Votação: notas de 1 a 5, só fixos que jogaram votam, ninguém vota em si, voto anônimo, descarte de extremos configurável.
  - Enxertos recebem votos e acumulam histórico, mas não votam.
  - Posições: Goleiro, Defesa, Ala, Meio defensivo, Meio ofensivo, Atacante (principal e secundária), podem mudar.
  - `joga_no_gol`: jogador de linha que às vezes vai para o gol . O goleiro de cada jogo é definido no dia.
  - Sorteio: potes por nota geral, goleiros entram no sorteio, regras "nunca juntos"/"sempre juntos" (obrigatórias)
    e "preferencialmente separados/juntos" (custo `peso_regra_preferencial`, quebradas se desequilibrarem os times);
    também time fixo (sempre/preferencialmente no Amarelo ou Preto), grupo "nunca todos no mesmo time" e as opções
    `rodizio_banco`, `dividir_convidados`, `equilibrar_atributos` (desligadas por padrão).
  - Pé preferencial (`jogadores.pe`: Destro, Canhoto, Ambidestro): aparece no card e desempata o sorteio dividindo os canhotos (`peso_pe`).
- Nota geral (0–99) calculada em `src/nota.js`: votação (atributos + notas das rodadas encerradas) e números dos jogos;
  votos de 1 a 5 viram 40 a 99; nota só conta com `votos_min` votos; nota inicial do admin (`nota_ajuste`) é só o ponto de partida.
  O sorteio usa a nota geral convertida para 1–5. Cards só para fixos e enxertos marcados (`card_convidado`); aparecem para todos com `cards_publicos = 1`.
  Visual: `cards_faixas = 0` → card padrão amarelo/preto e destaque preto/dourado (nota ≥ `faixa_destaque`); 1 → bronze/prata/ouro/destaque.
- Craque da rodada: maior média do grupo após a votação encerrar (empate: todos; mínimo de max(3, `votos_min`) votos), calculado em `craquesDasRodadas`;
  conta como estatística (Destaques, ficha), aparece em Jogos e no topo de Cards e gera PNG (canvas) para o WhatsApp.
- Fotos ficam na tabela `fotos` (base64, reduzidas no celular) e são servidas em `/api/foto/:id`.
- Antes de enviar: `npm test` e testar a tela com `npm run local`.
