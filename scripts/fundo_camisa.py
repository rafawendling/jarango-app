"""Gera public/img/fundo-camisa.svg: fundo do card padrão no modelo da camiseta amarela (faixas pinceladas, escorridos e respingos).
Uso: python3 scripts/fundo_camisa.py [semente] public/img/fundo-camisa.svg"""
import random, sys
W, H = 300, 430
AM, PR, VD = "#f2e500", "#161616", "#1f7a4d"

def borda(y, rnd, amp=2.2, passo=3.5):
    pts, x = [], 0
    while x <= W:
        dy = rnd.uniform(-amp, amp)
        if rnd.random() < .12: dy += rnd.choice([-1, 1]) * rnd.uniform(2.5, 6)   # marcas de cerda
        pts.append((x, y + dy)); x += rnd.uniform(passo * .6, passo * 1.4)
    pts.append((W, y + rnd.uniform(-amp, amp)))
    return pts

def faixa(y0, y1, cor, rnd, escorridos, zona_curta=None):
    """Faixa com topo e base irregulares; escorridos saem da base (zona_curta: (x0,x1,max) limita o comprimento)."""
    topo = borda(y0, rnd); base = borda(y1, rnd)
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in topo)
    for x, y in reversed(base):
        d += f" L{x:.1f} {y:.1f}"
    d += "Z"
    out = [f'<path fill="{cor}" d="{d}"/>']
    for _ in range(escorridos):
        x = rnd.uniform(4, W - 4); w = rnd.uniform(2.2, 6.5)
        comp = rnd.uniform(10, 70) if rnd.random() < .55 else rnd.uniform(4, 16)
        curta = zona_curta and zona_curta[0] < x < zona_curta[1]
        if curta: comp = min(comp, zona_curta[2])
        yb = y1 - 2
        out.append(f'<path fill="{cor}" d="M{x-w/2:.1f} {yb:.1f} L{x-w/2:.1f} {yb+comp:.1f} '
                   f'A{w/2:.1f} {w/2:.1f} 0 0 0 {x+w/2:.1f} {yb+comp:.1f} L{x+w/2:.1f} {yb:.1f}Z"/>')
        if not curta and rnd.random() < .35:  # gota solta abaixo do escorrido
            out.append(f'<circle fill="{cor}" cx="{x:.1f}" cy="{yb+comp+rnd.uniform(5,11):.1f}" r="{w/2*rnd.uniform(.6,.9):.1f}"/>')
    return out

def respingos(cx, cy, cor, rnd, n=9, raio=22):
    out = []
    for _ in range(n):
        out.append(f'<circle fill="{cor}" cx="{cx+rnd.uniform(-raio,raio):.1f}" cy="{cy+rnd.uniform(-raio*.6,raio*.6):.1f}" r="{rnd.uniform(.7,2.8):.1f}"/>')
    return out

def gerar(semente=7):
    rnd = random.Random(semente)
    p = [f'<rect width="{W}" height="{H}" fill="{AM}"/>']
    # ordem de pintura de baixo para cima: o que está acima escorre por cima do que está abaixo
    p += faixa(190, 242, PR, rnd, 16, zona_curta=(30, 270, 6))   # 2ª faixa preta (escorre no amarelo de baixo)
    p += faixa(102, 192, VD, rnd, 14)                              # faixa verde (escorre na preta)
    p += faixa(46, 108, PR, rnd, 15)                               # 1ª faixa preta (escorre na verde)
    p += respingos(236, 30, PR, rnd) + respingos(58, 36, PR, rnd, 6, 14)
    p += respingos(150, 160, AM, rnd, 6, 16)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="none">' + "".join(p) + "</svg>"

if __name__ == "__main__":
    s = gerar(int(sys.argv[1]) if len(sys.argv) > 1 else 7)
    open(sys.argv[2] if len(sys.argv) > 2 else "/tmp/fundo.svg", "w").write(s)
