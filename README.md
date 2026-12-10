# mercadoxbrasil

Site da Mercado X Brasil (mercadoxbrasil.com.br), loja irmã da Mercado Apple Brasil com tudo que não é Apple. Publicado pelo GitHub Pages a partir do branch `main`. Mesmo modelo do site da Apple (repositório site-mercadoapple): sem preço, o cliente monta o pedido e manda pelo WhatsApp.

## Como mudar o site

1. Edite `tools/index.src.html` (texto e visual), `assets/app.js` (montador: lista `CATALOGO`) ou as listas em `tools/build.py` (`VITRINE` e `ABAS` dos destaques, `ATALHOS` da abertura).
2. Rode `python3 tools/build.py`. Ele gera o `index.html`, o `sitemap.xml` e o `assets/app.<hash>.js` minificado.
3. Rode `python3 tools/check.py`. Ele confere arquivos citados, âncoras, ícones das categorias, dados pro Google e se o build está em dia.
4. Faça o commit e o push. O GitHub repete a conferência a cada push (aba Actions).

Nunca edite o `index.html` nem o `assets/app.<hash>.js` na mão: o build escreve por cima.

- `tools/paginas.py` gera a Privacidade e a 404 com o gerador comum dos sites (Bolaoloteca, `fonte/sites/paginas_apoio.py`). Mudou o que o site guarda ou usa? Muda o texto lá e gera de novo.
- `tools/arte.py` gera os ícones e a `img/og.jpg`. Só precisa rodar quando a marca mudar.
- Letra: Archivo (licença SIL Open Font, em `fonts/OFL.txt`), recortada em `fonts/archivo-mx.woff2`: pesos 400 a 900, larguras 100% a 125%, só os caracteres do português.

## Regras do conteúdo (briefing de 09/12/2026)

- Sem preço na página. Pedido pelo WhatsApp da loja, (19) 99889-9974.
- Prazo sempre 2 a 6 dias úteis. Nada de data limite de pedido nem de "chega antes do Natal".
- Nunca anunciar "1ª linha", genérico, imitação ou réplica, de nenhuma marca.
- Não usar "Garantia Apple" nem prometer garantia do fabricante: escrever só "Novo e lacrado" até o Vila definir a garantia da loja.
- Quando o modelo tiver versão nacional (Anatel), dizer isso no montador (`nac: true`).
- Fotos: só imagens oficiais das marcas, sem foto de pessoa famosa.
- No parcelado, "Maquininha na loja" vem antes do link de pagamento.
- O rodapé aponta pra mercadoapplebrasil.com.br ("Procurando Apple?").
- O catálogo é o portfólio base: não depende de o item estar na lista do dia.

## O que protege o site

- O nome do JavaScript muda quando o conteúdo muda, então ninguém fica com versão velha em cache.
- A página só aceita script e fonte do próprio site (Content-Security-Policy). Conexão de fora, só com o serviço de notificações (script.google.com), e só quando a pessoa ativa as notificações.
- O pedido fica só no aparelho do cliente; nada vai pra servidor nenhum.
- Menu ☰ e notificações (10/12/2026): `menu.js` e `notificacoes.js` são gerados pelos scripts comuns dos sites (Bolaoloteca, `fonte/menu_lateral.py` e `fonte/ntfcfg.py`, site `mercadox`), e o `sw.js`/`aviso.json` também. Para mandar uma notificação: `aviso.json` com `id` novo, `titulo`, `texto`, `url` e `tipo` "novidade", e publicar.
