#!/usr/bin/env python3
"""Gera privacidade/index.html e 404.html da Mercado X no padrão dos sites do Vila.

Usa o gerador comum (fonte/sites/paginas_apoio.py do repositório Bolaoloteca), com a configuração abaixo.
Se o site passar a usar outro serviço ou a guardar outra coisa, mude o texto aqui e gere de novo.
Uso: BOLAOLOTECA=<pasta do repositório Bolaoloteca> python3 tools/paginas.py
     (sem BOLAOLOTECA, procura ../Bolaoloteca e ../mercadoapplebrasil/Bolaoloteca)
"""
import importlib.util, os, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = "https://wa.me/5519998899974?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Mercado%20X%20e%20quero%20falar%20com%20a%20loja."

CONFIG = dict(
    dir=os.path.basename(RAIZ), url="https://mercadoxbrasil.com.br/", nome="Mercado X Brasil", marca="Mercado X <b>Brasil</b>",
    attr="data-tema", claro="claro", escuro="escuro", key="tema", tc=("#ffffff", "#000000"), externo=True,
    light=dict(bg="#ffffff", card="#f3f3f5", ink="#131418", mute="#5c5d66", line="#dcdce2", ac="#b93a0b", hb="#ffffff", hi="#131418", fb="#f3f3f5", fi="#131418", btn="#ff5a1f", btni="#131418"),
    dark=dict(bg="#000000", card="#151619", ink="#f4f4f6", mute="#a2a3ab", line="#2b2c31", ac="#ff8a5c", hb="#000000", hi="#f4f4f6", fb="#151619", fi="#f4f4f6", btn="#ff6a2b", btni="#000000"),
    fonts="self", disp="Archivo", body="Archivo", dispcase=False,
    desc="O que o site da Mercado X Brasil guarda no seu navegador e quais serviços de terceiros ele usa.",
    lead="O site da Mercado X Brasil não pede cadastro, não envia formulários e não usa cookies de rastreamento nem anúncios.",
    secs=[
        "<h2>O que fica no seu navegador</h2><p>Três coisas, guardadas só no seu aparelho: o tema (claro ou escuro), se os sons do site estão ligados e o pedido que você está montando (os produtos, a forma de pagamento e o nome que você digitar), pra nada se perder se você sair e voltar. Nada disso é enviado pra ninguém. Pra apagar o pedido, toque em Limpar pedido; pra apagar tudo, limpe os dados do site nas configurações do navegador.</p>",
        "<h2>Montador de orçamento</h2><p>O site não envia nem guarda o seu pedido em nenhum servidor. A mensagem só sai quando você toca em Enviar pelo WhatsApp: ela vai pra loja pelo WhatsApp, e o que acontece depois segue as regras dele.</p>",
        "<h2>Notificações (opcional)</h2><p>Só começam se você tocar em ativar, em Menu › Notificações. Elas avisam sobre as novidades da loja: lançamentos e produtos que chegaram. Para entregar, o seu navegador manda ao serviço do site (um script do Google Apps Script) o endereço de entrega do aparelho e os tipos que você escolheu; as escolhas ficam guardadas também no seu aparelho. Não guardamos nome, telefone, e-mail nem localização. Para parar, toque em Desligar neste aparelho, no mesmo lugar.</p>",
        "<h2>Serviços de terceiros</h2><ul>"
        "<li><b>Hospedagem:</b> o site fica no GitHub Pages. Como em qualquer hospedagem, o GitHub recebe seu endereço IP e dados técnicos do acesso.</li><li><b>Contagem de visitas:</b> o site usa o Cloudflare Web Analytics para contar visitas, páginas abertas e de onde o acesso veio. Ele não usa cookies e não identifica quem você é; a Cloudflare recebe seu endereço IP e dados técnicos do acesso.</li>"
        "<li><b>Links:</b> WhatsApp, Google Maps, Waze e o site da Mercado Apple Brasil só abrem quando você toca neles e seguem as regras próprias.</li>"
        "<li><b>Fontes de letra:</b> ficam no próprio site, então nenhuma empresa recebe seu IP por causa delas.</li></ul>",
        "<h2>Seus dados</h2><p>O site não guarda dados seus fora do seu aparelho. Pra tirar dúvidas ou pedir que apaguem uma conversa, fale com a loja pelo WhatsApp.</p>",
    ])
E404 = ("Essa página não existe", "O endereço pode ter mudado. Volte pro início ou chame a loja no WhatsApp.", [("/", "Ir pro início"), (WA, "Chamar no WhatsApp")])


def gerador():
    pai = os.path.dirname(RAIZ)
    for d in (os.environ.get("BOLAOLOTECA"), os.path.join(pai, "Bolaoloteca"), os.path.join(pai, "mercadoapplebrasil", "Bolaoloteca")):
        if d and os.path.isfile(os.path.join(d, "fonte", "sites", "paginas_apoio.py")):
            spec = importlib.util.spec_from_file_location("paginas_apoio", os.path.join(d, "fonte", "sites", "paginas_apoio.py"))
            m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
            return m
    sys.exit("não achei o Bolaoloteca (fonte/sites/paginas_apoio.py): passe BOLAOLOTECA=<pasta>")


if __name__ == "__main__":
    pa = gerador()
    pa.ROOT = os.path.dirname(RAIZ)
    pa.E404[CONFIG["dir"]] = E404
    os.makedirs(os.path.join(RAIZ, "privacidade"), exist_ok=True)
    open(os.path.join(RAIZ, "privacidade", "index.html"), "w", encoding="utf-8").write(pa.pagina(CONFIG, "priv"))
    open(os.path.join(RAIZ, "404.html"), "w", encoding="utf-8").write(pa.pagina(CONFIG, "404"))
    print("gerado: privacidade/ e 404.html")
