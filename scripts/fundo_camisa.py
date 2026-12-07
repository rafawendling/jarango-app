"""Fundos no modelo da camiseta amarela do Jarango (faixas pinceladas, escorridos e respingos).

Gera:
  public/img/fundo-camisa.svg  fundo do card padrão (300 x 430)
  public/img/fundo-topo.svg    faixa do topo do app (2400 x 180, repete na horizontal)

Uso: python3 scripts/fundo_camisa.py
"""
import random
from pathlib import Path

AM, PR, VD = "#f2e500", "#161616", "#1f7a4d"
RAIZ = Path(__file__).resolve().parent.parent


def borda(y, W, rnd, amp=2.2, passo=3.5):
    pts, x = [], 0
    while x <= W:
        dy = rnd.uniform(-amp, amp)
        if rnd.random() < .12:
            dy += rnd.choice([-1, 1]) * rnd.uniform(2.5, 6)   # marcas de cerda do pincel
        pts.append((x, y + dy))
        x += rnd.uniform(passo * .6, passo * 1.4)
    pts.append((W, y + rnd.uniform(-amp, amp)))
    return pts


def faixa(y0, y1, cor, W, rnd, escorridos, zona_curta=None, comp_max=70):
    """Faixa com topo e base irregulares; os escorridos saem da base.
    zona_curta = (x0, x1, max): limita o comprimento dos escorridos nesse trecho (ex.: atrás do nome)."""
    topo, base = borda(y0, W, rnd), borda(y1, W, rnd)
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in topo)
    d += "".join(f" L{x:.1f} {y:.1f}" for x, y in reversed(base)) + "Z"
    out = [f'<path fill="{cor}" d="{d}"/>']
    for _ in range(escorridos):
        x, w = rnd.uniform(4, W - 4), rnd.uniform(2.2, 6.5)
        comp = rnd.uniform(10, comp_max) if rnd.random() < .55 else rnd.uniform(4, 16)
        curta = zona_curta and zona_curta[0] < x < zona_curta[1]
        if curta:
            comp = min(comp, zona_curta[2])
        yb = y1 - 2
        out.append(f'<path fill="{cor}" d="M{x-w/2:.1f} {yb:.1f} L{x-w/2:.1f} {yb+comp:.1f} '
                   f'A{w/2:.1f} {w/2:.1f} 0 0 0 {x+w/2:.1f} {yb+comp:.1f} L{x+w/2:.1f} {yb:.1f}Z"/>')
        if not curta and rnd.random() < .35:   # gota solta abaixo do escorrido
            out.append(f'<circle fill="{cor}" cx="{x:.1f}" cy="{yb+comp+rnd.uniform(5,11):.1f}" r="{w/2*rnd.uniform(.6,.9):.1f}"/>')
    return out


def respingos(cx, cy, cor, rnd, n=9, raio=22):
    return [f'<circle fill="{cor}" cx="{cx+rnd.uniform(-raio,raio):.1f}" cy="{cy+rnd.uniform(-raio*.6,raio*.6):.1f}" '
            f'r="{rnd.uniform(.7,2.8):.1f}"/>' for _ in range(n)]


def svg(W, H, partes, esticar):
    par = ' preserveAspectRatio="none"' if esticar else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"{par}>' + "".join(partes) + "</svg>"


def fundo_card(semente=7):
    W, H, rnd = 300, 430, random.Random(semente)
    p = [f'<rect width="{W}" height="{H}" fill="{AM}"/>']
    # pintura de baixo para cima: a faixa de cima escorre por cima da de baixo
    p += faixa(190, 242, PR, W, rnd, 16, zona_curta=(30, 270, 6))   # 2ª faixa preta (escorre no amarelo do nome)
    p += faixa(102, 192, VD, W, rnd, 14)                              # faixa verde
    p += faixa(46, 108, PR, W, rnd, 15)                               # 1ª faixa preta
    p += respingos(236, 30, PR, rnd) + respingos(58, 36, PR, rnd, 6, 14) + respingos(150, 160, AM, rnd, 6, 16)
    return svg(W, H, p, True)


def fundo_topo(semente=11):
    """Topo do app: o título fica na faixa preta; embaixo, amarelo (atrás dos cartões de números)."""
    W, H, rnd = 2400, 180, random.Random(semente)
    p = [f'<rect width="{W}" height="{H}" fill="{AM}"/>']
    p += faixa(150, 190, AM, W, rnd, 0)                               # amarelo embaixo (atrás dos cartões)
    p += faixa(104, 152, VD, W, rnd, 90, comp_max=34)                 # faixa verde
    p += faixa(12, 108, PR, W, rnd, 120, comp_max=38)                 # faixa preta do título
    for x in range(120, W, 260):
        p += respingos(x + rnd.uniform(-60, 60), 7, PR, rnd, 5, 30)
        p += respingos(x + rnd.uniform(-60, 60), 128, AM, rnd, 3, 20)
    return svg(W, H, p, False)


if __name__ == "__main__":
    pasta = RAIZ / "public" / "img"
    pasta.mkdir(exist_ok=True)
    (pasta / "fundo-camisa.svg").write_text(fundo_card(), encoding="utf-8")
    (pasta / "fundo-topo.svg").write_text(fundo_topo(), encoding="utf-8")
    print("ok:", pasta)
