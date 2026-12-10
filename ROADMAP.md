# Roadmap · Mercado X Brasil · mercadoxbrasil.com.br

Loja irmã da Mercado Apple, com montador de orçamento pelo WhatsApp. Nunca editar o index.html direto: tools/index.src.html → python3 tools/build.py → python3 tools/check.py.

Atualizado em 09/12/2026. Rotina e padrões dos sites: ver PADRAO.md no repositório Bolaoloteca.

## Feito
- [x] 1ª versão (09/12): abertura com atalhos por marca, destaques do briefing em abas, montador com as 12 categorias e 68 linhas do briefing, mensagem pronta pro WhatsApp, Pix ou cartão (maquininha antes do link), versão nacional marcada, loja aberta ou fechada, dúvidas e caminho pra Mercado Apple no rodapé
- [x] Padrão dos sites: claro por padrão e escuro pelo botão do rodapé, botão atualizar no modo app, favicon e ícones, manifest completo, og/twitter, JSON-LD (loja, site e perguntas), Privacidade e 404, robots, sitemap e arquivo do Search Console
- [x] Acessibilidade conferida (axe) nos dois modos de cor, em 390 e 1440 px: sem violação. Topo conferido no modo app em 320, 375, 390 e 430 px
- [x] Publicado no GitHub Pages (09/12, 23h07) e DNS na Cloudflare, conta padrão, zona com dolly/zac (09/12, 23h14): 4 registros A do GitHub Pages e CNAME www → mercadoapplebrasil.github.io, todos "Somente DNS"; TXT "v=spf1 -all" e _dmarc "v=DMARC1; p=reject" (a loja não usa e-mail neste domínio)
- [x] Certificado emitido e Enforce HTTPS ligado no GitHub Pages: site no ar em https://mercadoxbrasil.com.br (09/12, 23h25)
- [x] Link de volta no rodapé do mercadoapplebrasil.com.br: "Procurando outras marcas?" (09/12)
- [x] Search Console (conta lucasgvilela@gmail.com): propriedade "Prefixo do URL" verificada sozinha pelo arquivo HTML e sitemap.xml enviado (09/12). Não apagar o google5dd4744fd3b29297.html
- [x] Garmin saiu do site da Mercado Apple e fica só aqui (09/12)

## Próximos (em ordem)
- [ ] Levar a configuração de tools/paginas.py pro paginas_apoio.py do Bolaoloteca, junto dos outros sites

## Decisões do Vila (antes de divulgar)
- [ ] Garantia da loja nos importados (até lá o site diz só "Novo e lacrado")
- [ ] Instagram próprio da Mercado X ou divulgar pelo @mercadoapplebrasil (o site está sem Instagram por enquanto)
- [ ] Starlink Mini: confirmar o custo com o fornecedor antes de entrar nos destaques
- [ ] Fotos oficiais dos destaques (hoje os cards são etiquetas sem foto)
- [ ] Motorola: detalhar os modelos quando chegar lista nova
- [ ] Logo definitiva (a atual é provisória: o X laranja e branco)

## Depois
- [ ] Páginas por categoria (celulares, Garmin, drones) para busca

## Checklist de toda mudança
- git pull --rebase antes de editar e antes de publicar (mais de uma sessão mexe nos sites).
- Conferir em tela de celular, nos dois modos de cor, e sem erro no console.
- Página nova: link no rodapé quando fizer sentido e entrada no sitemap (tools/build.py). Se ela coletar ou mandar algo para fora, atualizar a Privacidade (tools/paginas.py).
- Marcar aqui o que foi feito.
