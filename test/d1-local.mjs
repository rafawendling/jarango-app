// Banco D1 simulado com o SQLite do Node (só para testes locais, sem Cloudflare)
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");

class Stmt {
  constructor(db, sql, args = []) { this.db = db; this.sql = sql; this.args = args; }
  bind(...args) { return new Stmt(this.db, this.sql, args.map(a => (a === undefined ? null : a))); }
  _leitura() { return /^\s*(SELECT|WITH)/i.test(this.sql) || /RETURNING/i.test(this.sql); }
  async first() { return this.db.prepare(this.sql).get(...this.args) ?? null; }
  async all() { return { results: this.db.prepare(this.sql).all(...this.args), success: true, meta: {} }; }
  async run() {
    const r = this.db.prepare(this.sql).run(...this.args);
    return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
  }
  _sync() {
    if (this._leitura()) return { results: this.db.prepare(this.sql).all(...this.args), success: true, meta: {} };
    const r = this.db.prepare(this.sql).run(...this.args);
    return { results: [], success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
  }
}

// teste = true: as migrações 0002–0005 (dados do grupo) são trocadas pelos dados fixos de test/fixtures
// (28 jogos de exemplo), para os testes não dependerem dos jogadores reais.
export function criarD1({ teste = true } = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  const fixtures = readdirSync(join(RAIZ, "test", "fixtures"));
  for (const f of readdirSync(join(RAIZ, "migrations")).sort()) {
    const fx = teste && fixtures.find(x => x.slice(0, 4) === f.slice(0, 4));
    db.exec(readFileSync(fx ? join(RAIZ, "test", "fixtures", fx) : join(RAIZ, "migrations", f), "utf8"));
  }
  return {
    _db: db,
    prepare: sql => new Stmt(db, sql),
    async batch(stmts) {
      db.exec("BEGIN");
      try { const out = stmts.map(s => s._sync()); db.exec("COMMIT"); return out; }
      catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}
