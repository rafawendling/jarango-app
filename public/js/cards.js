/* Cards dos jogadores (estilo FIFA): frente, verso, aba "Cards" */
const CARDS = { dados: null, filtro: "todos", carregando: null };
const SIGLAS_NOME = { FIN: "Finalização", PAS: "Passe", DRI: "Drible", DEF: "Defesa", VEL: "Velocidade", FIS: "Físico",
  REF: "Reflexo", ELA: "Elasticidade", POS: "Posicionamento", SAI: "Saída do gol", REP: "Reposição", PES: "Jogo com os pés" };
const ORDEM_LINHA = ["FIN", "DRI", "PAS", "DEF", "VEL", "FIS"], ORDEM_GOL = ["REF", "ELA", "POS", "SAI", "REP", "PES"];
const ABREV_POS = { "Goleiro": "GOL", "Defesa": "DEF", "Ala": "ALA", "Meio defensivo": "MD", "Meio ofensivo": "MO", "Atacante": "ATA" };
const n1c = x => (Math.round(x * 10) / 10).toFixed(1).replace(".", ",");
const dm = iso => iso.slice(8, 10) + "/" + iso.slice(5, 7);
const iniciais = nome => nome.split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase();

function fotoHTML(c, cls) {
  return c.foto ? `<div class="${cls}" style="background-image:url('${esc(c.foto)}')"></div>`
    : `<div class="${cls} sem-foto"><span>${esc(iniciais(c.nome))}</span></div>`;
}

function statsDoSite(c) {
  if (typeof S === "undefined" || !S) return null;
  const p = S.players.find(x => x.nome === c.nome);
  if (!p) return null;
  const pos = (lista, sorter, ok) => { if (!ok) return "—"; const i = lista().sort(sorter).findIndex(x => x.nome === c.nome); return i < 0 ? "—" : (i + 1) + "º"; };
  if (c.goleiro) {
    const G = p.G;
    return [[G.j, "Jogos no gol"], [G.gs, "Gols sofridos"], [G.j ? dec(G.media, 1) : "—", "Média GS"],
      [G.j ? pct(G.aprov) : "—", "Aproveit."], [G.pts, "Pontos"], [pct(p.jt / S.total), "Presença"],
      [`${G.v}-${G.e}-${G.d}`, "V-E-D"], [pos(gks, RANK.gpts, G.ok), "Pontos"], [pos(gks, RANK.gvaz, G.ok), "Menos vazado"]];
  }
  const L = p.L;
  return [[L.j, "Jogos"], [L.gols, "Gols"], [L.j ? dec(L.gpj, 2) : "—", "Gols/jogo"],
    [L.j ? pct(L.aprov) : "—", "Aproveit."], [L.pts, "Pontos"], [pct(p.jt / S.total), "Presença"],
    [`${L.v}-${L.e}-${L.d}`, "V-E-D"], [pos(linha, RANK.gols, L.ok), "Artilharia"], [pos(linha, RANK.pts, L.ok), "Pontos"]];
}

function frenteCard(c) {
  const ordem = c.goleiro ? ORDEM_GOL : ORDEM_LINHA;
  const attrs = ordem.map(s => `<div title="${SIGLAS_NOME[s]}"><b>${c.atributos && c.atributos[s] != null ? c.atributos[s] : "–"}</b><span>${s === "PES" ? "PÉS" : s}</span></div>`).join("");
  const pos = [c.pos1, c.pe].filter(Boolean).map(p => p.toUpperCase()).join(" · ");
  const cr = c.especial;
  return `<div class="cd-face cd-frente">
    <div class="cd-brilho"></div>${cr ? '<div class="cd-raios"></div>' : ""}
    ${fotoHTML(c, "cd-foto")}
    <div class="cd-topo"><div class="cd-ovr">${c.overall ?? "–"}</div><div class="cd-pos">${ABREV_POS[c.pos1] || "—"}</div></div>
    <img class="cd-esc" src="/escudo.png" alt="">
    ${c.craque && !cr ? `<div class="cd-craque">⭐ Craque da rodada</div>` : ""}
    ${cr ? `<div class="cd-selo">★ CRAQUE DA RODADA · ${dm(cr.data)} ★</div>` : c.faixa === "destaque" ? `<div class="cd-selo">★ DESTAQUE ★</div>` : ""}
    <div class="cd-nome ${c.nome.length > 11 ? "longo" : ""}">${esc(c.nome)}</div>
    <div class="cd-sub">${cr ? `<b>NOTA ${n1c(cr.media)}</b>${cr.gols ? ` · ${cr.gols} GO${cr.gols > 1 ? "LS" : "L"}` : ""} · ${cr.time.toUpperCase()} ${cr.placar}` : esc(pos || "POSIÇÃO A DEFINIR")}</div>
    <div class="cd-linha"></div>
    <div class="cd-attrs">${attrs}</div>
    <div class="cd-rod">${cr ? `JARANGO · RODADA ${cr.data.split("-").reverse().join("/")}` : `JARANGO · ${new Date().getFullYear()}`}</div>
  </div>`;
}

function graficoSerie(serie) {
  if (!serie || serie.length < 2) return `<div class="cd-vazio">A evolução aparece depois de algumas rodadas.</div>`;
  const pts = serie.slice(-20), vs = pts.map(p => p.overall);
  const mn = Math.min(...vs) - 2, mx = Math.max(...vs) + 2, W = 256, H = 46;
  const xy = pts.map((p, i) => [4 + i * (W - 8) / (pts.length - 1), 4 + (H - 8) * (1 - (p.overall - mn) / (mx - mn || 1))]);
  const mes = iso => ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][+iso.slice(5, 7) - 1];
  return `<svg class="cd-graf" viewBox="0 0 ${W} ${H + 14}">
    <polyline points="${xy.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="3.5" fill="currentColor"/><circle cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="4.5" fill="currentColor"/>
    <text x="4" y="${H + 12}" font-size="9" font-weight="700" fill="currentColor">${mes(pts[0].data)} ${pts[0].overall}</text>
    <text x="${W - 4}" y="${H + 12}" font-size="9" font-weight="700" fill="currentColor" text-anchor="end">${mes(pts.at(-1).data)} ${pts.at(-1).overall}</text></svg>`;
}

function versoCard(c) {
  const st = statsDoSite(c);
  const rod = c.rodadas.length
    ? `<div class="vs-ult">${c.rodadas.map(r => `<div class="${r.time === "Amarelo" ? "a" : "v"}" title="${r.resultado === "V" ? "Vitória" : r.resultado === "E" ? "Empate" : "Derrota"} ${r.placar}">
        <i class="res-${r.resultado}">${r.resultado}</i><small class="d">${dm(r.data)}</small>${n1c(r.media)}<small>${r.placar}</small></div>`).join("")}</div>`
    : `<div class="vs-vazio">Sem votações encerradas ainda.</div>`;
  return `<div class="cd-face cd-verso vs">
    <div class="vs-topo">${fotoHTML(c, "cd-mini")}<div><b>${esc(c.nome)}</b><small>${esc([c.pos1 || "Posição a definir", c.pe].filter(Boolean).join(" · "))}</small></div><div class="cd-ov">${c.overall ?? "–"}</div></div>
    <div class="vs-st">${st ? st.map(([v, r]) => `<div><b>${v}</b><span>${r}</span></div>`).join("") : ""}</div>
    <div class="vs-sec">Últimas rodadas · nota do grupo</div>${rod}
    <div class="vs-sec">Evolução da nota geral</div><div class="vs-graf">${graficoSerie(c.serie)}</div>
    <div class="vs-rod">TOQUE PARA VOLTAR</div>
  </div>`;
}

function cardHTML(c, escala = 1) {
  return `<div class="cd-wrap" style="width:${300 * escala}px;height:${430 * escala}px">
    <div class="cd faixa-${c.faixa}${c.especial ? " t-" + c.especial.time.toLowerCase() : ""}" style="transform:scale(${escala})" onclick="this.classList.toggle('virado')">
      <div class="cd-giro">${frenteCard(c)}${versoCard(c)}</div>
    </div></div>`;
}

async function carregarCards(forcar) {
  if (CARDS.dados && !forcar) return CARDS.dados;
  CARDS.dados = await API("GET", "/api/cards");
  return CARDS.dados;
}

async function renderCards() {
  const alvo = $("#cards");
  alvo.innerHTML = `<p class="note">Carregando…</p>`;
  let d;
  try { d = await carregarCards(true); } catch (e) { alvo.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; return; }
  if (!d.cards) { alvo.innerHTML = `<div class="card"><p class="note">Os cards ainda não foram liberados pelo administrador. Em breve!</p></div>`; return; }
  const f = CARDS.filtro;
  let lista = d.cards.filter(c => f === "todos" || (f === "fixos" && c.tipo === "Fixo") || (f === "enxertos" && c.tipo === "Enxerto") || (f === "goleiros" && c.goleiro));
  lista.sort((a, b) => (b.overall ?? -1) - (a.overall ?? -1) || a.nome.localeCompare(b.nome, "pt-BR"));
  const esc_ = window.innerWidth < 520 ? 0.52 : 0.62;
  const bt = (k, t) => `<button class="pill ${f === k ? "on" : ""}" onclick="CARDS.filtro='${k}';renderCards()">${t}</button>`;
  alvo.innerHTML = `
    ${!d.publico ? `<div class="msg info">Só você (administrador) está vendo os cards. Para liberar para todos: Administração → Votações → Liberar cards.</div>` : ""}
    ${craquesHTML(d, d.craquesUltima || [], window.innerWidth < 520 ? 0.9 : 0.85, "Craque da última rodada")}
    <div class="filtros">${bt("todos", "Todos")}${bt("fixos", "Fixos")}${d.cards.some(c => c.tipo === "Enxerto") ? bt("enxertos", "Enxertos") : ""}${bt("goleiros", "Goleiros")}</div>
    <p class="note">Toque em um card para ampliar. No card ampliado, toque para ver o verso.
      ${d.faixas.modo === "faixas" ? `Cores: bronze até ${d.faixas.prata - 1} · prata ${d.faixas.prata}–${d.faixas.ouro - 1} · ouro ${d.faixas.ouro}–${d.faixas.destaque - 1} · destaque ${d.faixas.destaque}+.`
        : `Card preto e dourado: destaque (nota geral ${d.faixas.destaque} ou mais).`}</p>
    <div class="cd-grade">${lista.map(c => `<div class="cd-item" onclick="abrirCard(${c.id})">${cardHTML(c, esc_).replace("onclick=\"this.classList.toggle('virado')\"", "")}</div>`).join("")}</div>`;
}

function abrirCard(id) {
  const c = CARDS.dados.cards.find(x => x.id === id);
  const escala = Math.min(1.25, (window.innerWidth - 40) / 300, (window.innerHeight - 110) / 430);
  const partes = c.partes ? `<div class="cd-partes">Nota geral ${c.overall ?? "–"} = votação ${c.partes.votacao ?? "–"}
    (atributos ${c.partes.atributos ?? "–"} · rodadas ${c.partes.rodadas ?? "–"} · inicial ${c.partes.inicial ?? "–"}) e números ${c.partes.numeros ?? "–"}
    ${c.votantesAtributos ? ` · ${c.votantesAtributos} avaliaram os atributos` : ""}<br><small>Só o administrador vê este detalhe.</small></div>` : "";
  const m = document.createElement("div");
  m.className = "cd-modal";
  m.innerHTML = `<div class="cd-fundo" onclick="this.parentNode.remove()"></div><div class="cd-caixa">${cardHTML(c, escala)}
    <div class="cd-acoes"><button class="btn sec peq" onclick="this.closest('.cd-modal').querySelector('.cd').classList.toggle('virado')">↻ Virar</button>
    <button class="btn sec peq" onclick="this.closest('.cd-modal').remove()">Fechar</button></div>${partes}</div>`;
  document.body.appendChild(m);
}

/* ---------- craque da rodada ---------- */
function cardCraque(d, cr) {
  const c = d.cards.find(x => x.id === cr.jogador_id);
  return c ? { ...c, faixa: "craque", especial: cr } : null;
}
function craquesHTML(d, lista, escala, titulo) {
  const itens = lista.map(cr => ({ cr, c: cardCraque(d, cr) })).filter(x => x.c);
  if (!itens.length) return "";
  return `<div class="cq-bloco">${titulo ? `<h3>⭐ ${titulo} · ${dm(itens[0].cr.data)}</h3>` : ""}
    <div class="cq-cards">${itens.map(({ cr, c }) => `<div class="cq-item">${cardHTML(c, escala)}
      <button class="btn ok peq" onclick="compartilharCraque(${cr.jogador_id}, ${cr.jogo_id})">📲 Enviar imagem</button></div>`).join("")}</div></div>`;
}
async function mostrarCraqueJogo(det, jogoId) {
  const alvo = det.querySelector(".jogo-craque");
  if (alvo.dataset.ok) return;
  alvo.dataset.ok = 1;
  try {
    const d = await carregarCards();
    if (!d.cards) return;
    alvo.innerHTML = craquesHTML(d, (d.craques || []).filter(c => c.jogo_id === jogoId), window.innerWidth < 520 ? 0.8 : 0.7, "");
  } catch (e) {}
}

/* Imagem (PNG) do card do craque, desenhada no canvas para funcionar em qualquer celular */
const carregarImg = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
function retArred(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
async function imagemCraque(c) {
  const cr = c.especial, amarelo = cr.time === "Amarelo", K = 3;
  const cv = document.createElement("canvas"); cv.width = 300 * K; cv.height = 430 * K;
  const g = cv.getContext("2d"); g.scale(K, K);
  const fonte = (peso, tam) => `${peso} ${tam}px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;
  const espaco = v => { try { g.letterSpacing = v; } catch (e) {} };
  const ouro = "#f4cf63", tx = amarelo ? "#1b1700" : "#fff", txSuave = amarelo ? "rgba(27,23,0,.8)" : "rgba(255,255,255,.85)";
  retArred(g, 0, 0, 300, 430, 24); g.save(); g.clip();
  const gr = g.createLinearGradient(0, 0, 300, 430);
  (amarelo ? [[0, "#6b5c00"], [.22, "#d8c300"], [.38, "#fff8b0"], [.5, "#e9d600"], [.7, "#7a6a00"], [.88, "#f5e86a"], [1, "#9a8800"]]
        : [[0, "#050505"], [.22, "#2e2e2e"], [.38, "#9a9a9a"], [.5, "#363636"], [.7, "#080808"], [.88, "#707070"], [1, "#1b1b1b"]]).forEach(([o, cor]) => gr.addColorStop(o, cor));
  g.fillStyle = gr; g.fillRect(0, 0, 300, 430);
  g.fillStyle = "rgba(255,255,255,.17)";
  for (let a = 0; a < 360; a += 18) {
    const r1 = a * Math.PI / 180, r2 = (a + 7) * Math.PI / 180;
    g.beginPath(); g.moveTo(150, 129); g.lineTo(150 + 700 * Math.cos(r1), 129 + 700 * Math.sin(r1)); g.lineTo(150 + 700 * Math.cos(r2), 129 + 700 * Math.sin(r2)); g.closePath(); g.fill();
  }
  retArred(g, 8, 8, 284, 414, 16); g.strokeStyle = "rgba(244,207,99,.75)"; g.lineWidth = 1.5; g.stroke();
  // foto
  g.save(); retArred(g, 43, 18, 214, 226, 16); g.clip();
  try {
    const im = await carregarImg(c.foto);
    const k = Math.max(214 / im.width, 226 / im.height), w = im.width * k, h = im.height * k;
    g.drawImage(im, 43 + (214 - w) / 2, 18 + (226 - h) / 2, w, h);
  } catch (e) {
    g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(43, 18, 214, 226);
    g.fillStyle = "rgba(255,255,255,.5)"; g.font = fonte(900, 72); g.textAlign = "center"; g.fillText(iniciais(c.nome), 150, 155);
  }
  g.restore();
  retArred(g, 41.5, 16.5, 217, 229, 17); g.strokeStyle = ouro; g.lineWidth = 3; g.stroke();
  // nota e posição
  retArred(g, 14, 18, 62, 80, 12); g.fillStyle = amarelo ? "rgba(255,250,205,.6)" : "rgba(0,0,0,.6)"; g.fill(); g.strokeStyle = ouro; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = tx; g.textAlign = "center"; g.font = fonte(900, 44); espaco("-2px"); g.fillText(c.overall ?? "–", 45, 62);
  g.font = fonte(800, 16); espaco("0px"); g.fillText(ABREV_POS[c.pos1] || "—", 45, 88);
  // escudo
  try {
    const esc_ = await carregarImg("/escudo.png");
    g.save(); g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 4; g.shadowOffsetY = 2; g.drawImage(esc_, 232, 16, 56, 56); g.restore();
  } catch (e) {}
  // selo
  const selo = `★ CRAQUE DA RODADA · ${dm(cr.data)} ★`;
  g.font = fonte(900, 9.5); espaco("1.5px");
  const sw = g.measureText(selo).width + 22;
  const sg = g.createLinearGradient(150 - sw / 2, 0, 150 + sw / 2, 0); sg.addColorStop(0, "#e9bf4b"); sg.addColorStop(.5, "#fff0b8"); sg.addColorStop(1, "#e9bf4b");
  retArred(g, 150 - sw / 2, 236, sw, 18, 9); g.fillStyle = sg; g.fill();
  g.fillStyle = "#2b1d05"; g.fillText(selo, 150, 248.5);
  // nome, linha da rodada
  g.fillStyle = tx; espaco("1px"); g.font = fonte(900, c.nome.length > 11 ? 22 : 27); g.fillText(c.nome.toUpperCase(), 150, 284);
  espaco(".5px"); g.font = fonte(700, 11); g.fillStyle = txSuave;
  g.fillText(`NOTA ${n1c(cr.media)}${cr.gols ? ` · ${cr.gols} GO${cr.gols > 1 ? "LS" : "L"}` : ""} · ${cr.time.toUpperCase()} ${cr.placar}`, 150, 303);
  g.fillStyle = "rgba(244,207,99,.8)"; g.fillRect(40, 310, 220, 1.5);
  // atributos
  const ordem = c.goleiro ? ORDEM_GOL : ORDEM_LINHA;
  espaco("0px");
  ordem.forEach((sg2, i) => {
    const x = i % 2 ? 165 : 40, y = 337 + Math.floor(i / 2) * 27;
    g.textAlign = "right"; g.font = fonte(900, 16.5); g.fillStyle = tx;
    g.fillText(c.atributos && c.atributos[sg2] != null ? c.atributos[sg2] : "–", x + 26, y);
    g.textAlign = "left"; g.font = fonte(600, 16.5); g.fillText(sg2 === "PES" ? "PÉS" : sg2, x + 34, y);
  });
  g.textAlign = "center"; g.font = fonte(800, 10); espaco("2px"); g.fillStyle = amarelo ? "rgba(27,23,0,.6)" : "rgba(255,255,255,.6)";
  g.fillText(`JARANGO · RODADA ${cr.data.split("-").reverse().join("/")}`, 150, 412);
  g.restore();
  retArred(g, 1.5, 1.5, 297, 427, 23); g.strokeStyle = ouro; g.lineWidth = 3; g.stroke();
  return new Promise(ok => cv.toBlob(ok, "image/png"));
}
async function compartilharCraque(jogadorId, jogoId) {
  const d = await carregarCards();
  const cr = (d.craques || []).find(x => x.jogador_id === jogadorId && x.jogo_id === jogoId);
  const c = cr && cardCraque(d, cr);
  if (!c) return;
  const blob = await imagemCraque(c);
  const nomeArq = `craque-da-rodada-${cr.data}-${c.nome.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}.png`;
  const arq = new File([blob], nomeArq, { type: "image/png" });
  const texto = `⭐ Craque da rodada de ${dm(cr.data)}: ${c.nome} (nota ${n1c(cr.media)})`;
  try {
    if (navigator.canShare && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq], text: texto }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove();
}
