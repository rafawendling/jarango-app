-- Dias da semana com jogo (0 = domingo … 6 = sábado). Jarangonhonha: segunda e sábado.
INSERT OR IGNORE INTO config (chave, valor, descricao) VALUES
  ('dias_jogo', '1,6', 'Dias da semana com jogo (0 = domingo, 1 = segunda … 6 = sábado), separados por vírgula');

-- Mesmos ajustes que o MVMF usa hoje (07/12/2026)
UPDATE config SET valor = '0.7' WHERE chave = 'peso_votacao';
UPDATE config SET valor = '0.3' WHERE chave = 'peso_numeros';
UPDATE config SET valor = '90'  WHERE chave = 'faixa_destaque';
UPDATE config SET valor = '4'   WHERE chave = 'qtd_potes';
UPDATE config SET valor = '4'   WHERE chave = 'revisao_atributos_meses';
