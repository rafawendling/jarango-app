-- Jogador de linha que também pode jogar no gol (sugerido como goleiro no sorteio)
ALTER TABLE jogadores ADD COLUMN joga_no_gol INTEGER NOT NULL DEFAULT 0;
