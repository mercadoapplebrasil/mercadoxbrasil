#!/usr/bin/env python3
"""Monta o index.html da Mercado X Brasil a partir de tools/index.src.html.

Troca os marcadores:
  <!--SPRITE-->   pelos ícones das categorias (um <symbol> por categoria, usados com <use>)
  <!--ATALHOS-->  pelos atalhos de marca da abertura
  <!--VITRINE-->  pelas abas e cards de destaque
Para mudar a vitrine, edite só VITRINE e ABAS abaixo. Para mudar o montador, edite CATALOGO em assets/app.js.
Depois rode:  python3 tools/build.py  e  python3 tools/check.py
"""
import html, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://mercadoxbrasil.com.br/"

# Ícones próprios (48x48, traço da cor do texto, um detalhe na cor de destaque). Sem logo de marca nenhuma.
AC = 'style="fill:var(--acento);stroke:none"'
ACT = 'style="stroke:var(--acento)"'
ICONES = {
    "samsung": f'<rect x="13" y="4" width="22" height="40" rx="5"/><circle cx="19.5" cy="11.5" r="2.7" {AC}/>'
               '<circle cx="19.5" cy="18.6" r="2.7" fill="currentColor" stroke="none"/><circle cx="19.5" cy="25.7" r="2.7" fill="currentColor" stroke="none"/>'
               '<circle cx="26.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/>',
    "xiaomi": f'<rect x="13" y="4" width="22" height="40" rx="5"/><rect x="16.5" y="7.5" width="13.5" height="13.5" rx="3.6" {AC}/>'
              '<circle cx="20.4" cy="11.4" r="1.9" fill="currentColor" stroke="none"/><circle cx="26.1" cy="11.4" r="1.9" fill="currentColor" stroke="none"/>'
              '<circle cx="20.4" cy="17.1" r="1.9" fill="currentColor" stroke="none"/><circle cx="26.1" cy="17.1" r="1.1" fill="currentColor" stroke="none"/>',
    "android": f'<rect x="13" y="4" width="22" height="40" rx="5"/><rect x="16.6" y="13" width="14.8" height="24" rx="2.4" {AC}/>'
               '<circle cx="24" cy="8.7" r="1.4" fill="currentColor" stroke="none"/>',
    "robusto": '<rect x="12" y="4" width="24" height="40" rx="6"/><rect x="16.6" y="10.5" width="14.8" height="27" rx="2"/>'
               f'<path d="M12 13v-3a6 6 0 0 1 6-6h3M36 13v-3a6 6 0 0 0-6-6h-3M12 35v3a6 6 0 0 0 6 6h3M36 35v3a6 6 0 0 1-6 6h-3" {ACT} stroke-width="4.2"/>',
    "tablet": f'<rect x="4.5" y="10" width="39" height="28" rx="4.5"/><rect x="9" y="14.5" width="30" height="19" rx="1.6" {AC}/>',
    "garmin": '<path d="M18.6 13.4 20 5h8l1.4 8.4M18.6 34.6 20 43h8l1.4-8.4"/><circle cx="24" cy="24" r="12"/>'
              '<path d="M36.2 19.6h2.3M36.2 28.4h2.3M11.8 19.6H9.5M11.8 28.4H9.5"/>'
              f'<path d="M24 16.2a7.8 7.8 0 1 1-7.3 5" {ACT} stroke-width="3.2"/>',
    "gps": f'<path d="M29 11V3.5"/><rect x="14" y="11" width="20" height="33" rx="5"/><rect x="17.8" y="15" width="12.4" height="11.5" rx="1.6" {AC}/>'
           '<path d="M19 32.5h10M19 37.5h6"/>',
    "drone": '<path d="M18.5 18.5 12 12M29.5 18.5 36 12M18.5 29.5 12 36M29.5 29.5 36 36"/>'
             '<circle cx="10" cy="10" r="6"/><circle cx="38" cy="10" r="6"/><circle cx="10" cy="38" r="6"/><circle cx="38" cy="38" r="6"/>'
             f'<rect x="17.5" y="17.5" width="13" height="13" rx="3.8" {AC}/>',
    "som": '<rect x="12" y="3.5" width="24" height="41" rx="5"/><circle cx="24" cy="16" r="6.4"/><circle cx="24" cy="32" r="6.4"/>'
           f'<circle cx="24" cy="16" r="2.4" {AC}/><circle cx="24" cy="32" r="2.4" {AC}/>',
    "vestivel": '<path d="M4 19.5h40"/>'
                f'<path d="M5 19.5h15.6l-1.3 9a4.2 4.2 0 0 1-4.2 3.6h-4.8a4.2 4.2 0 0 1-4.2-3.6z" {AC}/>'
                f'<path d="M43 19.5H27.4l1.3 9a4.2 4.2 0 0 0 4.2 3.6h4.8a4.2 4.2 0 0 0 4.2-3.6z" {AC}/>'
                '<path d="M5 19.5h15.6l-1.3 9a4.2 4.2 0 0 1-4.2 3.6h-4.8a4.2 4.2 0 0 1-4.2-3.6zM43 19.5H27.4l1.3 9a4.2 4.2 0 0 0 4.2 3.6h4.8a4.2 4.2 0 0 0 4.2-3.6z"/>'
                '<path d="M20.6 22c2.2-1.5 4.6-1.5 6.8 0"/><circle cx="8.6" cy="15.6" r="1.3" fill="currentColor" stroke="none"/>',
    "casa": '<circle cx="24" cy="24" r="17"/>'
            f'<path d="M12.3 12.6a16.5 16.5 0 0 1 23.4 0" {ACT} stroke-width="4.2"/>'
            '<circle cx="24" cy="19.5" r="3.8"/><path d="M18.5 31h11"/>',
    "games": '<path d="M24 29.5v9M16.5 43h15M24 38.5 18.5 43M24 38.5 29.5 43"/>'
             '<rect x="8.5" y="9.5" width="31" height="20" rx="3" transform="rotate(-12 24 19.5)"/>'
             f'<path d="M35.5 3.6a8 8 0 0 1 6.9 6.6" {ACT} stroke-width="3"/>'
             f'<path d="M34.6 8.2a3.6 3.6 0 0 1 3.1 3" {ACT} stroke-width="3"/>',
}


def sprite():
    simbolos = "".join(
        f'<symbol id="i-{k}" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.4" '
        f'stroke-linecap="round" stroke-linejoin="round">{v}</g></symbol>' for k, v in ICONES.items())
    return f'<svg class="sprite" aria-hidden="true" focusable="false">{simbolos}</svg>'


def icone(k, cls="ic"):
    return f'<svg class="{cls}" aria-hidden="true" focusable="false"><use href="#i-{k}"/></svg>'


# Atalhos da abertura: marca, categoria do montador
ATALHOS = [("Samsung", "samsung"), ("Xiaomi", "xiaomi"), ("Garmin", "garmin"),
           ("DJI", "drone"), ("JBL", "som"), ("Ray-Ban Meta", "vestivel")]


def atalhos():
    return "".join(f'<button type="button" class="atalho" data-cat="{c}">{icone(c)}<span>{esc(n)}</span></button>'
                   for n, c in ATALHOS)


# Cores reais dos produtos (bolinhas aproximadas; o nome da cor vai escrito do lado)
CORES = {
    "Preto": "#1d1d1f", "Branco": "#f4f4f2", "Azul": "#3a5ba8", "Violeta": "#6b4fa0", "Prata": "#c9cbcf",
    "Rosa": "#efb2c3", "Lilás": "#b9a4da", "Verde": "#5d8a6d", "Laranja": "#ef7b2f", "Cinza": "#8c8f95",
    "Aqua": "#74cfcf", "Dourado": "#cfa95f", "Space Gray": "#55585e",
}

# Destaques (★ do briefing de 09/12/2026). Starlink Mini fica fora até o Vila confirmar o custo com o fornecedor.
ABAS = [("cel", "Celulares"), ("rel", "Relógios"), ("dro", "Drones"), ("mais", "Som e mais")]
VITRINE = [
    dict(aba="cel", marca="Samsung", nome="Galaxy S26 Ultra", ops=["12/256", "12/512", "16/1TB"], cores=["Preto", "Azul", "Violeta", "Branco"], cat="samsung", m="Galaxy S26 Ultra"),
    dict(aba="cel", marca="Samsung", nome="Galaxy S26", ops=["12/256"], cores=["Preto", "Azul", "Violeta"], cat="samsung", m="Galaxy S26"),
    dict(aba="cel", marca="Xiaomi", nome="Redmi Note 17", ops=["4/128", "6/128", "8/256"], cores=["Preto", "Lilás", "Verde"], cat="xiaomi", m="Redmi Note 17"),
    dict(aba="cel", marca="Xiaomi", nome="Poco X8 Pro 5G", ops=["8/256", "12/512"], cores=["Preto", "Verde"], cat="xiaomi", m="Poco X8 Pro 5G"),
    dict(aba="cel", texto=True, nome="Celulares robustos", desc="À prova de queda e água. Pra campo, obra e agro.", cat="robusto"),
    dict(aba="cel", texto=True, nome="Outras marcas", desc="Realme, Nothing, Honor, Tecno e Infinix.", cat="android"),
    dict(aba="rel", marca="Garmin", nome="Forerunner 165", ops=["165", "165 Music"], cores=["Preto", "Branco"], cat="garmin", m="Forerunner 165"),
    dict(aba="rel", marca="Garmin", nome="Forerunner 265", ops=["265", "265S"], cores=["Preto", "Branco", "Azul"], cat="garmin", m="Forerunner 265"),
    dict(aba="rel", marca="Garmin", nome="Fenix 8", ops=["43 mm", "47 mm", "51 mm"], cores=["Dourado", "Branco", "Space Gray"], cat="garmin", m="Fenix 8"),
    dict(aba="rel", texto=True, nome="GPS Garmin", desc="Edge 840 Solar, eTrex Solar e GPSMAP 66i.", cat="gps"),
    dict(aba="dro", marca="DJI", nome="DJI Neo 2", ops=["Neo 2", "Combo", "Motion Combo"], cat="drone", m="DJI Neo 2", nota="O mais fácil pra começar"),
    dict(aba="dro", marca="DJI", nome="DJI Mini 5 Pro", ops=["Simples", "Combo", "Combo RC2", "Combo Plus"], cat="drone", m="DJI Mini 5 Pro"),
    dict(aba="dro", texto=True, nome="Todos os drones", desc="Flip, Mini 3, Lito, Air 3S e Avata 2. O Combo vem com 3 baterias.", cat="drone"),
    dict(aba="mais", marca="JBL", nome="JBL PartyBox 130", cat="som", m="JBL PartyBox 130", nota="Caixa de som pra festa"),
    dict(aba="mais", marca="Ray-Ban Meta", nome="Óculos Ray-Ban Meta", ops=["Gen 2", "Gen 3"], cat="vestivel", m="Óculos Ray-Ban Meta", nota="Wayfarer, lente transitions ou de sol"),
    dict(aba="mais", texto=True, nome="Casa inteligente", desc="Echo Dot Max e robô aspirador Xiaomi.", cat="casa"),
    dict(aba="mais", texto=True, nome="Internet e games", desc="Starlink Mini, PlayStation 5, Switch 2 e Backbone.", cat="games"),
    dict(aba="mais", texto=True, nome="Tablets", desc="Redmi Pad 2 e Redmi Pad 2 Pro.", cat="tablet"),
]


def esc(s):
    return html.escape(s, quote=True)


def lista(itens):
    return itens[0] if len(itens) == 1 else ", ".join(itens[:-1]) + " e " + itens[-1]


def card(v):
    alvo = f'data-cat="{v["cat"]}"' + (f' data-m="{esc(v["m"])}"' if v.get("m") else "")
    bt = f'<button type="button" class="cBtn" {alvo}>Montar orçamento<span class="vh">: {esc(v["nome"])}</span></button>'
    if v.get("texto"):
        return (f'<article class="card texto"><div class="cCorpo">{icone(v["cat"], "cIco")}<h3>{esc(v["nome"])}</h3>'
                f'<p>{esc(v["desc"])}</p></div>{bt}</article>')
    partes = [f'<p class="cMarca">{esc(v["marca"])}</p>{icone(v["cat"], "cIco")}<h3>{esc(v["nome"])}</h3>']
    if v.get("nota"):
        partes.append(f'<p class="cNota">{esc(v["nota"])}</p>')
    if v.get("ops"):
        partes.append('<ul class="cOps">' + "".join(f"<li>{esc(o)}</li>" for o in v["ops"]) + "</ul>")
    if v.get("cores"):
        bolas = "".join(f'<span class="sw" style="--c:{CORES[c]}"></span>' for c in v["cores"])
        partes.append(f'<p class="cCores"><span class="sws" aria-hidden="true">{bolas}</span>{esc(lista(v["cores"]))}</p>')
    return f'<article class="card"><div class="cCorpo">{"".join(partes)}</div>{bt}</article>'


def vitrine():
    tabs, paineis = [], []
    for i, (aba, rot) in enumerate(ABAS):
        sel = "true" if i == 0 else "false"
        tabs.append(f'<button type="button" role="tab" id="t-{aba}" aria-controls="p-{aba}" aria-selected="{sel}"'
                    f'{"" if i == 0 else " tabindex=" + chr(34) + "-1" + chr(34)}>{rot}</button>')
        itens = [card(v) for v in VITRINE if v["aba"] == aba]
        paineis.append(f'<div class="trilho" role="tabpanel" id="p-{aba}" aria-labelledby="t-{aba}" tabindex="0"'
                       f'{"" if i == 0 else " hidden"}>{"".join(itens)}</div>')
    return (f'<div class="abas" role="tablist" aria-label="Destaques por tipo de produto"><span class="abaFundo" aria-hidden="true"></span>{"".join(tabs)}</div>'
            + "".join(paineis))


def empacotar_js():
    """Minifica assets/app.js (terser, se houver Node) e grava com o hash do conteúdo no nome:
    quando o arquivo muda o nome muda, então nenhum celular fica com versão velha em cache."""
    import glob, hashlib, subprocess
    fonte = os.path.join(RAIZ, "assets", "app.js")
    codigo = open(fonte, encoding="utf-8").read()
    try:
        r = subprocess.run(["npx", "-y", "terser@5.51.4", fonte, "--compress", "--mangle"], capture_output=True, text=True, timeout=180)
        if r.returncode == 0 and len(r.stdout) > 1000:
            codigo = r.stdout
        else:
            print("aviso: terser falhou, app.js vai sem minificar")
    except Exception as e:  # sem Node: publica o arquivo como está
        print("aviso: sem terser (", e, "), app.js vai sem minificar")
    nome = "assets/app." + hashlib.sha256(codigo.encode()).hexdigest()[:10] + ".js"
    for velho in glob.glob(os.path.join(RAIZ, "assets", "app.*.js")):
        os.remove(velho)
    open(os.path.join(RAIZ, nome), "w", encoding="utf-8").write(codigo)
    return nome


def enxugar_css(pagina):
    """Tira comentários e quebras de linha do <style> (não mexe dentro das regras)."""
    def limpa(m):
        css = re.sub(r"/\*.*?\*/", "", m.group(2), flags=re.S)
        return m.group(1) + "".join(l.strip() for l in css.splitlines()) + "</style>"
    return re.sub(r"(<style[^>]*>)(.*?)</style>", limpa, pagina, flags=re.S)


def main():
    src = open(os.path.join(RAIZ, "tools", "index.src.html"), encoding="utf-8").read()
    out = (src.replace("<!--SPRITE-->", sprite())
              .replace("<!--ATALHOS-->", atalhos())
              .replace("<!--VITRINE-->", vitrine()))
    out = out.replace('<script src="assets/app.js" defer></script><!--APPJS-->', f'<script src="{empacotar_js()}" defer></script>')
    out = enxugar_css(out)
    open(os.path.join(RAIZ, "index.html"), "w", encoding="utf-8").write(out)
    # Sitemap com a data da última publicação (o Google usa o lastmod pra saber que mudou)
    from datetime import datetime
    from zoneinfo import ZoneInfo
    hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date().isoformat()
    open(os.path.join(RAIZ, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'  <url><loc>{SITE}</loc><lastmod>{hoje}</lastmod></url>\n'
        f'  <url><loc>{SITE}privacidade/</loc><lastmod>{hoje}</lastmod></url>\n'
        '</urlset>\n')
    print("index.html:", len(out.encode()), "bytes")


if __name__ == "__main__":
    main()
