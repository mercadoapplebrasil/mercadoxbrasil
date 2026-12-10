#!/usr/bin/env python3
"""Gera os ícones e a imagem de compartilhamento da Mercado X Brasil (rodar só quando mudar a marca).

- favicon.ico, img/w/favicon-32.png, icon-192.png, icon-512.png: a marca (quadrado arredondado com o X)
- img/w/apple-touch-icon.png (180) e img/w/icon-maskable-512.png: fundo cheio, o iPhone e o Android arredondam
- img/og.jpg (1200x630): a imagem que aparece quando alguém manda o link no WhatsApp
Precisa de rsvg-convert e, para a og.jpg, de Playwright com Chrome.
Uso: python3 tools/arte.py
"""
import os, subprocess, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, "tools"))
import build  # noqa: E402  (ícones das categorias)

TINTA, LARANJA = "#131418", "#ff5a1f"
X = (f'<path d="M45 19 19 45" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
     f'<path d="m19 19 26 26" stroke="{TINTA}" stroke-width="16" stroke-linecap="round"/>'
     f'<path d="m19 19 26 26" stroke="{LARANJA}" stroke-width="9" stroke-linecap="round"/>')
REDONDO = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="{TINTA}"/>{X}</svg>'
CHEIO = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="{TINTA}"/>{X}</svg>'
SEGURO = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="{TINTA}"/>'
          f'<g transform="translate(32 32) scale(.72) translate(-32 -32)">{X}</g></svg>')


def png(svg, tam, saida):
    tmp = "/tmp/_mx.svg"
    open(tmp, "w").write(svg)
    subprocess.run(["rsvg-convert", "-w", str(tam), "-h", str(tam), tmp, "-o", saida], check=True)


def icones():
    w = os.path.join(RAIZ, "img", "w")
    os.makedirs(w, exist_ok=True)
    png(REDONDO, 32, os.path.join(w, "favicon-32.png"))
    png(REDONDO, 192, os.path.join(w, "icon-192.png"))
    png(REDONDO, 512, os.path.join(w, "icon-512.png"))
    png(CHEIO, 180, os.path.join(w, "apple-touch-icon.png"))
    png(SEGURO, 512, os.path.join(w, "icon-maskable-512.png"))
    png(REDONDO, 256, "/tmp/_mx256.png")
    Image.open("/tmp/_mx256.png").save(os.path.join(RAIZ, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
    open(os.path.join(RAIZ, "favicon.svg"), "w").write(REDONDO + "\n")


def og():
    from playwright.sync_api import sync_playwright
    fonte = "file://" + os.path.join(RAIZ, "fonts", "archivo-mx.woff2")
    simbolos = "".join(
        f'<symbol id="i-{k}" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.4" '
        f'stroke-linecap="round" stroke-linejoin="round">{v}</g></symbol>' for k, v in build.ICONES.items())
    ics = "".join(f'<svg class="ic"><use href="#i-{k}"/></svg>' for k in ("samsung", "garmin", "drone", "som", "vestivel", "games"))
    pagina = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:A;src:url({fonte}) format("woff2");font-weight:400 900;font-stretch:100% 125%}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:{TINTA};color:#fff;font-family:A;--acento:{LARANJA};display:flex;flex-direction:column;justify-content:space-between;padding:70px 80px 64px}}
.topo{{display:flex;align-items:center;gap:28px}}
.marca{{width:120px;height:120px}}
h1{{font-size:84px;font-weight:850;font-stretch:118%;letter-spacing:-.03em;line-height:1}}
.linha{{font-size:44px;font-weight:700;font-stretch:110%;color:{LARANJA};letter-spacing:-.01em;margin-top:6px}}
.pe{{display:flex;align-items:flex-end;justify-content:space-between}}
.pe p{{font-size:32px;color:#c9cad1;font-weight:500;line-height:1.3}}
.ics{{display:flex;gap:20px;color:#fff;padding-bottom:6px}}
.ic{{width:58px;height:58px}}
</style></head><body>
<svg width="0" height="0" style="position:absolute">{simbolos}</svg>
<div><div class="topo"><svg class="marca" viewBox="0 0 64 64">{REDONDO[REDONDO.index('>') + 1:-6]}</svg><h1>Mercado X<br>Brasil</h1></div>
<p class="linha">Samsung, Xiaomi, Garmin, DJI e JBL</p></div>
<div class="pe"><p>Novos e lacrados, em Pirassununga.<br>Preço do dia pelo WhatsApp.</p><div class="ics">{ics}</div></div>
</body></html>'''
    tmp = "/tmp/_mx_og.html"
    open(tmp, "w", encoding="utf-8").write(pagina)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        pg.goto("file://" + tmp)
        pg.wait_for_timeout(400)
        pg.screenshot(path="/tmp/_mx_og.png")
        b.close()
    Image.open("/tmp/_mx_og.png").convert("RGB").save(os.path.join(RAIZ, "img", "og.jpg"), quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    icones()
    og()
    print("ícones e og.jpg gerados")
