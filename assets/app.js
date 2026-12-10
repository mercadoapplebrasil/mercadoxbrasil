/* Mercado X Brasil: atalhos, vitrine, montador de orçamento e mensagem de WhatsApp.
   O site não mostra preço: tudo termina numa mensagem pronta pro WhatsApp da loja.
   Para mudar modelos do montador, edite só CATALOGO. Para mudar a vitrine, edite tools/build.py. */
(function () {
  "use strict";

  var FONE = "5519998899974";
  var CHAVE = "mx-pedido-v1";

  var calmo = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function $(id) { return document.getElementById(id); }
  function rolar(el, bloco) { if (el) el.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: bloco || "start" }); }

  // ---------- Som curto, só em resposta a um toque. Respeita a chave do silencioso do iPhone.
  var Som = (function () {
    var ctx = null, ligado = true;
    try { ligado = localStorage.getItem("mx-som") !== "0"; } catch (e) { /* segue com som */ }
    function ac() {
      if (!ctx) {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) { /* opcional */ }
        try { ctx = new C(); } catch (e) { return null; }
      }
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      return ctx;
    }
    function tom(f0, f1, dur, tipo, vol, atraso) {
      var c = ac(); if (!c) return;
      var t = c.currentTime + (atraso || 0), o = c.createOscillator(), g = c.createGain();
      o.type = tipo || "sine"; o.frequency.setValueAtTime(f0, t);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
    }
    function sopro(dur, vol) {
      var c = ac(); if (!c) return;
      var t = c.currentTime, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; f.type = "bandpass"; f.Q.value = 0.9;
      f.frequency.setValueAtTime(450, t); f.frequency.exponentialRampToValueAtTime(3800, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur);
    }
    // Escala pentatônica: cada item que entra no pedido sobe uma nota.
    var NOTAS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    function tocar(fn) { if (!ligado) return; try { fn(); } catch (e) { /* som nunca trava o pedido */ } }
    return {
      ligado: function () { return ligado; },
      ligar: function (v) { ligado = v; try { localStorage.setItem("mx-som", v ? "1" : "0"); } catch (e) { /* ok */ } },
      poe: function (n) {
        tocar(function () {
          var f = NOTAS[Math.max(0, Math.min(n - 1, NOTAS.length - 1))];
          tom(f * 0.8, f, 0.09, "triangle", 0.09); tom(f * 2, 0, 0.16, "sine", 0.03, 0.03);
          if (navigator.vibrate) navigator.vibrate(8);
        });
      },
      tira: function () { tocar(function () { tom(620, 300, 0.13, "triangle", 0.07); }); },
      toque: function () { tocar(function () { tom(1500, 0, 0.035, "triangle", 0.035); }); },
      envia: function () { tocar(function () { sopro(0.22, 0.06); tom(783.99, 0, 0.14, "sine", 0.07, 0.07); tom(1174.66, 0, 0.22, "sine", 0.06, 0.15); }); },
      limpa: function () { tocar(function () { tom(880, 196, 0.32, "triangle", 0.06); }); }
    };
  })();
  function bump(el, cls) {
    cls = cls || "bump"; if (!el || calmo) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  }
  // Onde o elemento fica quando a barra termina de subir (o getBoundingClientRect pegaria a barra no meio da animação).
  function caixaFinal(el) {
    var x = 0, y = 0, n = el, fixo = false;
    while (n) { x += n.offsetLeft; y += n.offsetTop; if (getComputedStyle(n).position === "fixed") { fixo = true; break; } n = n.offsetParent; }
    if (!fixo) { x -= window.scrollX; y -= window.scrollY; }
    return { left: x, top: y, width: el.offsetWidth, height: el.offsetHeight, bottom: y + el.offsetHeight };
  }
  // Um pontinho voa do botão tocado até o pedido (balão do WhatsApp ou barra de baixo), em arco.
  function voar(r, para, semBump) {
    if (calmo || !r || !para || !document.body.animate) return;
    var b = para.closest && para.closest(".barra") ? caixaFinal(para) : para.getBoundingClientRect();
    if (!b.width || b.bottom < 0 || b.top > window.innerHeight) return;
    var x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x1 = b.left + Math.min(b.width / 2, 48), y1 = b.top + Math.min(b.height / 2, 24);
    var my = Math.min(y0, y1) - 90, p = document.createElement("i"), q = document.createElement("i");
    p.className = "voo"; q.className = "vooPonto"; p.setAttribute("aria-hidden", "true"); p.appendChild(q); document.body.appendChild(p);
    p.animate([{ transform: "translateX(" + x0 + "px)" }, { transform: "translateX(" + x1 + "px)" }], { duration: 560, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
    q.animate([
      { transform: "translateY(" + y0 + "px) scale(1)", easing: "cubic-bezier(.2,.7,.4,1)" },
      { transform: "translateY(" + my + "px) scale(1.15)", offset: 0.42, easing: "cubic-bezier(.6,0,.8,.4)" },
      { transform: "translateY(" + y1 + "px) scale(.35)", opacity: 0.35 }
    ], { duration: 560, fill: "forwards" }).onfinish = function () { p.remove(); if (!semBump) bump(para); };
  }

  // ---------- Catálogo do montador (sem preço; o orçamento sai pelo WhatsApp)
  // Fonte: briefing de 09/12/2026 (listas dos fornecedores; Samsung de 30/11). É o portfólio base:
  // não depende de o item estar na lista do dia.
  // Modelo: n = nome · ops = versões (2 ou mais abre o painel; 1 entra direto, com a versão no nome)
  //         opNome = a versão já é o nome completo · cores, nota = informação · nac = versão nacional (Anatel)
  var AJUDA = { n: "Ainda não sei, quero ajuda", ajuda: true };
  var CATALOGO = [
    { id: "samsung", nome: "Samsung", desc: "Galaxy S26, Z Flip 8 e linha A", pergunta: "Qual Galaxy você quer?", opRot: "qual versão?",
      dica: "Galaxy novos e lacrados. Os modelos da linha A são versão nacional (Anatel).", modelos: [
      { n: "Galaxy S26 Ultra", ops: ["12/256", "12/512", "16/1TB"], cores: ["Preto", "Azul", "Violeta", "Branco"] },
      { n: "Galaxy S26", ops: ["12/256"], cores: ["Preto", "Azul", "Violeta"] },
      { n: "Galaxy S26+", ops: ["12/256"], cores: ["Branco"] },
      { n: "Galaxy S25 Ultra", ops: ["12/256", "1TB"], cores: ["Preto", "Azul", "Prata"] },
      { n: "Galaxy Z Flip 8", ops: ["12/256", "12/512"], cores: ["Rosa", "Preto"] },
      { n: "Galaxy A17", ops: ["4/128"], nac: true },
      { n: "Galaxy A07", ops: ["4/128"], nac: true },
      AJUDA] },
    { id: "xiaomi", nome: "Xiaomi", desc: "Redmi, Redmi Note e Poco", pergunta: "Qual Xiaomi você quer?", opRot: "qual versão?",
      dica: "A marca Android mais procurada depois da Samsung.", modelos: [
      { n: "Redmi Note 17", ops: ["4/128", "6/128", "8/256"], cores: ["Preto", "Lilás", "Verde"] },
      { n: "Redmi Note 17 Pro 5G", ops: ["6/128", "8/512"], cores: ["Preto", "Azul"] },
      { n: "Redmi Note 15 Pro+ 5G", ops: ["8/256", "12/512"] },
      { n: "Redmi 17", ops: ["4/128"], cores: ["Preto"] },
      { n: "Redmi 15C", ops: ["4/128", "8/256"] },
      { n: "Redmi A7 Pro", ops: ["4/128"] },
      { n: "Poco X8 Pro 5G", ops: ["8/256", "12/512"], cores: ["Preto", "Verde"] },
      { n: "Poco X8 Pro Max 5G", ops: ["12/256", "12/512"], cores: ["Branco", "Azul", "Laranja"] },
      { n: "Poco X8s 5G", ops: ["8/256", "12/512"] },
      { n: "Poco F9 Pro 5G", ops: ["12/256"] },
      { n: "Poco F7 5G", ops: ["12/256"], cores: ["Preto"] },
      { n: "Poco de entrada", ops: ["Poco C85", "Poco C81 Pro", "Poco C71"], opNome: true, nota: "De 4/128 a 8/256." },
      AJUDA] },
    { id: "android", nome: "Outras marcas", desc: "Realme, Nothing, Honor, Motorola e mais", pergunta: "Qual celular você quer?", opRot: "qual versão?",
      dica: "Bom custo-benefício pra quem não quer Samsung nem Xiaomi.", modelos: [
      { n: "Realme 16X 5G", ops: ["4/128", "8/256"], nac: true },
      { n: "Realme P4 Power 5G", ops: ["8/256"] },
      { n: "Realme de entrada", ops: ["Realme C100X", "Realme C85", "Realme Note 70"], opNome: true, nota: "De 4/128 a 8/256. O C100X tem NFC e é versão nacional (Anatel)." },
      { n: "Nothing Phone", ops: ["8/256", "12/256"] },
      { n: "Honor X7d", ops: ["8/256"] },
      { n: "Tecno Camon 30 5G", ops: ["8/256"] },
      { n: "Infinix Hot 70", ops: ["4/256"] },
      { n: "Motorola (linha Moto G)" },
      AJUDA] },
    { id: "robusto", nome: "Robustos", desc: "À prova de queda e água", pergunta: "Qual celular robusto você quer?", opRot: "qual versão?",
      dica: "À prova de queda e água. Pra campo, obra e agro.", modelos: [
      { n: "Doogee V50", ops: ["12/256", "12/512"] },
      { n: "Blackview BL7000 Pro 5G", ops: ["8/256", "8/512"] },
      { n: "Blackview Xplore 2", ops: ["12/256"], nota: "mensagem via satélite" },
      AJUDA] },
    { id: "tablet", nome: "Tablets", desc: "Redmi Pad 2 e Pad 2 Pro", pergunta: "Qual tablet você quer?", opRot: "qual versão?", modelos: [
      { n: "Redmi Pad 2 11\"", ops: ["4/128", "8/256"], cores: ["Cinza", "Lilás"] },
      { n: "Redmi Pad 2 Pro 12,1\"", ops: ["6/128"] }] },
    { id: "garmin", nome: "Garmin", desc: "Forerunner, Venu, Instinct e Fenix", pergunta: "Qual Garmin você quer?", opRot: "qual versão?",
      dica: "Corrida, academia, triatlo e aventura.", modelos: [
      { n: "Forerunner 165", ops: ["Forerunner 165", "Forerunner 165 Music"], opNome: true, cores: ["Preto", "Branco"] },
      { n: "Forerunner 55", cores: ["Preto", "Aqua"] },
      { n: "Forerunner 70 e 170", ops: ["Forerunner 70", "Forerunner 170", "Forerunner 170 Music"], opNome: true, nota: "43 mm.", cores: ["Preto", "Branco", "Prata"] },
      { n: "Forerunner 265", ops: ["Forerunner 265", "Forerunner 265S"], opNome: true, cores: ["Preto", "Branco", "Azul"] },
      { n: "Forerunner 570, 965 e 970", ops: ["Forerunner 570", "Forerunner 965", "Forerunner 970"], opNome: true, cores: ["Preto", "Branco", "Azul", "Cinza"] },
      { n: "Vivoactive", ops: ["Vivoactive 5", "Vivoactive 6"], opNome: true, cores: ["Preto", "Branco e dourado", "Azul", "Verde"] },
      { n: "Venu 3 e Venu Sq 2", ops: ["Venu 3", "Venu 3S", "Venu Sq 2"], opNome: true, cores: ["Rose", "Verde", "Soft Gold", "Branco"] },
      { n: "Venu 4", ops: ["41 mm", "45 mm"], cores: ["Roxo", "Lunar Gold", "Space Gray", "Preto"] },
      { n: "Instinct", ops: ["Instinct 3 Solar", "Instinct 2 Solar Tactical"], opNome: true, nota: "45 mm.", cores: ["Preto"] },
      { n: "Fenix 8", ops: ["43 mm", "47 mm", "51 mm"], cores: ["Dourado", "Branco", "Space Gray"] },
      { n: "Fenix 9", ops: ["47 mm", "51 mm"], cores: ["Preto", "Cinza"] },
      AJUDA] },
    { id: "gps", nome: "GPS Garmin", desc: "Ciclismo e trilha", pergunta: "Qual GPS você quer?", modelos: [
      { n: "Edge 840 Solar", nota: "ciclocomputador" },
      { n: "eTrex Solar", nota: "GPS de mão" },
      { n: "GPSMAP 66i", nota: "GPS com satélite" }] },
    { id: "drone", nome: "Drones DJI", desc: "Neo 2, Mini 5 Pro, Air 3S e mais", pergunta: "Qual drone você quer?", opRot: "qual kit?",
      dica: "A versão Combo vem com 3 baterias.", modelos: [
      { n: "DJI Neo 2", ops: ["DJI Neo 2", "DJI Neo 2 Combo", "DJI Neo 2 Motion Combo"], opNome: true, nota: "O mais fácil pra começar." },
      { n: "DJI Neo", ops: ["DJI Neo Combo", "DJI Neo Motion Combo"], opNome: true },
      { n: "DJI Flip", nota: "controle com tela" },
      { n: "DJI Mini 3" },
      { n: "DJI Mini 5 Pro", ops: ["Simples", "Combo", "Combo RC2", "Combo Plus"] },
      { n: "DJI Lito", ops: ["DJI Lito 1", "DJI Lito 1 Combo", "DJI Lito X1 Combo"], opNome: true },
      { n: "DJI Air 3S Combo", nota: "topo de linha" },
      { n: "DJI Avata 2 Fly Smart", nota: "voo FPV com óculos Goggles N3" },
      AJUDA] },
    { id: "som", nome: "Som JBL", desc: "Caixas PartyBox", pergunta: "Qual caixa você quer?", modelos: [
      { n: "JBL PartyBox 130" }, { n: "JBL PartyBox Encore 2 Plus" }, { n: "JBL PartyBox Stage 320" }] },
    { id: "vestivel", nome: "Vestíveis", desc: "Ray-Ban Meta, Oura Ring e fones", pergunta: "O que você procura?", opRot: "qual versão?", modelos: [
      { n: "Óculos Ray-Ban Meta", ops: ["Gen 2", "Gen 3"], nota: "Wayfarer, com lente transitions ou de sol." },
      { n: "Oura Ring 5", ops: ["tamanho 7", "tamanho 9"], cores: ["Preto", "Gold", "Rose"] },
      { n: "Google Fitbit Air", cores: ["Azul", "Rosa"] },
      { n: "Redmi Watch Active", ops: ["Redmi Watch 5 Active", "Redmi Watch 6 Active"], opNome: true },
      { n: "Fone Huawei FreeClip 2", cores: ["Preto", "Branco", "Rose Gold"] },
      { n: "Fone Redmi Buds 8 Active" }] },
    { id: "casa", nome: "Casa inteligente", desc: "Echo Dot Max e robô aspirador", pergunta: "O que você procura?", opRot: "qual modelo?", modelos: [
      { n: "Amazon Echo Dot Max", cores: ["Branco"] },
      { n: "Robô aspirador Xiaomi", ops: ["S40", "H50", "H50 Pro"], cores: ["Branco"] }] },
    { id: "games", nome: "Internet e games", desc: "Starlink Mini, PS5 e Switch 2", pergunta: "O que você procura?", modelos: [
      { n: "Starlink Mini", nota: "internet via satélite" },
      { n: "PlayStation 5 Digital" },
      { n: "Nintendo Switch 2" },
      { n: "Backbone para Xbox", nota: "controle de celular" }] }
  ];
  var PARCELAS = [6, 10, 12, 18, 21];

  // ---------- Regras de nome
  function temPainel(m) { return !!(m.ops && m.ops.length > 1); }
  function nomeOp(m, op) { return m.opNome ? op : m.n + " " + op; }
  function nomeItem(m, cat) {
    if (m.ajuda) return cat.nome + " (quero ajuda pra escolher)";
    return m.ops && m.ops.length === 1 ? nomeOp(m, m.ops[0]) : m.n;
  }
  function minusc(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function lista(a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]; }
  // O que aparece pequeno ao lado do nome, no botão do modelo
  function sufixo(m) {
    if (m.ops && m.ops.length === 1 && !m.opNome) return m.ops[0];
    if (m.nota && !temPainel(m)) return m.nota;
    if (m.cores && !temPainel(m)) return lista(m.cores.map(minusc));
    return "";
  }

  // ---------- Estado
  var escolhidos = [];             // itens {n, cat, base, nac}
  var pag = "pix", vezes = 12, meio = "Maquininha na loja", aberta = null, modeloAberto = null;

  var elCats = $("cats"), elMod = $("modelos"), elVazio = $("vazio"), elTitulo = $("tituloModelos"),
      elEnviar = $("enviar"), elNome = $("nome"), elBalao = $("balao"), elTexto = $("waTexto");

  function catPorId(id) { return CATALOGO.filter(function (c) { return c.id === id; })[0]; }
  function pos(nome) { for (var i = 0; i < escolhidos.length; i++) if (escolhidos[i].n === nome) return i; return -1; }
  function botao(cls, txt, on) {
    var b = document.createElement("button"); b.type = "button"; b.className = cls;
    if (txt) { var s = document.createElement("span"); s.textContent = txt; b.appendChild(s); }
    b.setAttribute("aria-pressed", on ? "true" : "false"); return b;
  }
  function icone(id, cls) {
    var NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use");
    s.setAttribute("class", cls || "ic"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    u.setAttribute("href", "#i-" + id); s.appendChild(u); return s;
  }

  // ---------- Desenho
  function desenharCats() {
    elCats.innerHTML = "";
    CATALOGO.forEach(function (cat) {
      var n = escolhidos.filter(function (i) { return i.cat === cat.id; }).length;
      var b = botao("cat", "", aberta === cat.id);
      var t = document.createElement("b"); t.textContent = cat.nome;
      var s = document.createElement("span"); s.textContent = n ? n + (n > 1 ? " escolhidos" : " escolhido") : cat.desc; if (n) s.className = "n";
      b.appendChild(icone(cat.id)); b.appendChild(t); b.appendChild(s);
      b.addEventListener("click", function () { Som.toque(); aberta = cat.id; modeloAberto = null; desenharCats(); desenharModelos(); rolar($("passo2")); });
      elCats.appendChild(b);
    });
  }

  function desenharModelos() {
    var cat = catPorId(aberta), elOp = $("opcoes"), elDica = $("dicaCat");
    elMod.innerHTML = ""; elOp.hidden = true; elDica.hidden = true;
    if (!cat) { elVazio.hidden = false; elTitulo.textContent = "Qual modelo?"; return; }
    elVazio.hidden = true; elTitulo.textContent = cat.pergunta;
    if (cat.dica) { elDica.textContent = cat.dica; elDica.hidden = false; }
    cat.modelos.forEach(function (m) {
      var nome = nomeItem(m, cat);
      var marcado = temPainel(m) ? escolhidos.some(function (i) { return i.base === m.n && i.cat === cat.id; }) : pos(nome) > -1;
      var b = botao("chip", m.n, marcado), suf = sufixo(m);
      if (suf) { var sm = document.createElement("small"); sm.textContent = suf; b.appendChild(sm); }
      if (m.nac) { var se = document.createElement("i"); se.className = "selo"; se.textContent = "nacional"; b.appendChild(se); }
      if (temPainel(m)) {
        b.setAttribute("aria-expanded", modeloAberto === m.n ? "true" : "false");
        b.setAttribute("aria-controls", "opcoes");
        if (modeloAberto === m.n) b.className += " aberto";
        b.addEventListener("click", function () {
          Som.toque(); modeloAberto = modeloAberto === m.n ? null : m.n; desenharModelos();
          if (modeloAberto) rolar($("opcoes"), "nearest");
        });
      } else {
        b.setAttribute("data-nome", nome);
        b.addEventListener("click", function () { var r = b.getBoundingClientRect(); modeloAberto = null; alternar(nome, cat, m, r); });
      }
      elMod.appendChild(b);
    });
    var m = cat.modelos.filter(function (x) { return x.n === modeloAberto; })[0];
    if (m && temPainel(m)) {
      elOp.hidden = false;
      $("opTitulo").textContent = m.n + ": " + (cat.opRot || "qual?");
      var elC = $("opChips"); elC.innerHTML = "";
      m.ops.forEach(function (op) {
        var nome = nomeOp(m, op), b = botao("chip", op, pos(nome) > -1);
        b.setAttribute("data-nome", nome);
        b.addEventListener("click", function () { alternar(nome, cat, m, b.getBoundingClientRect()); });
        elC.appendChild(b);
      });
      var info = [];
      if (m.cores) info.push("Cores: " + lista(m.cores) + ".");
      if (m.nota) info.push(m.nota);
      if (m.nac) info.push("Versão nacional (Anatel).");
      var elI = $("opInfo"); elI.textContent = info.join(" "); elI.hidden = !info.length;
    }
  }

  function alvo() { if (waNaTela) return elBalao; var b = $("barra"); return b && !b.hidden ? $("barraQtd") : null; }
  function alternar(nome, cat, m, r) {
    var i = pos(nome);
    if (i > -1) escolhidos.splice(i, 1); else escolhidos.push({ n: nome, cat: cat.id, base: m.n, nac: !!m.nac });
    desenharCats(); desenharModelos(); atualizar(i < 0);
    if (i > -1) { Som.tira(); return; }
    Som.poe(escolhidos.length);
    [].forEach.call(document.querySelectorAll("#modelos .chip, #opChips .chip"), function (x) { if (x.getAttribute("data-nome") === nome) bump(x, "tique"); });
    voar(r, alvo(), waNaTela);
  }

  function desenharVezes() {
    var el = $("vezes"); el.innerHTML = "";
    PARCELAS.forEach(function (n) {
      var b = botao("chip", n + "x", vezes === n);
      b.addEventListener("click", function () { Som.toque(); vezes = n; desenharVezes(); atualizar(); });
      el.appendChild(b);
    });
  }

  function marcarGrupo(id, attr, valor) {
    [].forEach.call($(id).children, function (x) { x.setAttribute("aria-pressed", x.getAttribute(attr) === valor ? "true" : "false"); });
  }

  // ---------- Mensagem (o mesmo formato que a loja já recebe do site da Apple, com o nome da Mercado X)
  function mensagem() {
    var nome = elNome.value.trim();
    var l = ["Olá! Vim pelo site da Mercado X e quero um orçamento" + (nome ? ". Meu nome é " + nome + "." : ":"), ""];
    escolhidos.forEach(function (i) { l.push("• " + i.n + (i.nac ? " (versão nacional)" : "")); });
    l.push("");
    l.push(pag === "pix" ? "Pagamento: Pix" : "Pagamento: cartão em " + vezes + "x, " + meio.toLowerCase());
    return l.join("\n");
  }

  var fmtHora = null; // criar o formatador custa caro em celular simples: cria uma vez só
  function horaSP() {
    try { fmtHora = fmtHora || new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }); return fmtHora.format(new Date()); }
    catch (e) { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  }

  function atualizar(animar) {
    $("wa").classList.remove("enviado");
    var n = escolhidos.length;
    if (n) {
      elTexto.textContent = mensagem();
      elBalao.classList.remove("vazio");
      $("waHora").textContent = horaSP();
    } else {
      elTexto.textContent = "Escolha os produtos e a sua mensagem se monta aqui.";
      elBalao.classList.add("vazio");
    }
    if (animar && !calmo) { elBalao.classList.remove("novo"); void elBalao.offsetWidth; elBalao.classList.add("novo"); }
    elEnviar.disabled = !n;
    $("limpar").hidden = !n;
    $("barraQtd").textContent = n + (n > 1 ? " itens no pedido" : " item no pedido");
    $("barraItens").textContent = escolhidos.map(function (i) { return i.n; }).join(", ");
    barra();
    salvar();
  }

  function enviar() {
    if (!escolhidos.length) return;
    Som.envia(); bump($("wa"), "enviado");
    window.location.href = "https://wa.me/" + FONE + "?text=" + encodeURIComponent(mensagem());
  }

  // ---------- Guarda o pedido no aparelho (sai pro WhatsApp e volta de onde parou)
  function nomesValidos() {
    var s = {};
    CATALOGO.forEach(function (cat) {
      cat.modelos.forEach(function (m) {
        if (temPainel(m)) m.ops.forEach(function (op) { s[nomeOp(m, op)] = { cat: cat.id, m: m }; });
        else s[nomeItem(m, cat)] = { cat: cat.id, m: m };
      });
    });
    return s;
  }
  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ e: escolhidos.map(function (i) { return i.n; }), p: pag, v: vezes, mi: meio, no: elNome.value }));
    } catch (e) { /* navegação privada: segue sem guardar */ }
  }
  function carregar() {
    var s;
    try { s = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { s = null; }
    if (!s) return;
    var validos = nomesValidos();
    (s.e || []).forEach(function (n) { var v = validos[n]; if (v && pos(n) < 0) escolhidos.push({ n: n, cat: v.cat, base: v.m.n, nac: !!v.m.nac }); });
    if (s.p === "cartao" || s.p === "pix") pag = s.p;
    if (PARCELAS.indexOf(s.v) > -1) vezes = s.v;
    if (s.mi === "Maquininha na loja" || s.mi === "Link de pagamento") meio = s.mi;
    if (typeof s.no === "string") elNome.value = s.no.slice(0, 60);
  }
  function limpar() {
    Som.limpa();
    escolhidos = []; pag = "pix"; vezes = 12; meio = "Maquininha na loja"; aberta = null; modeloAberto = null;
    elNome.value = "";
    marcarGrupo("pag", "data-pag", pag); marcarGrupo("meio", "data-meio", meio);
    $("blocoCartao").hidden = true; desenharVezes(); desenharCats(); desenharModelos(); atualizar();
    rolar($("orcamento"));
  }

  // ---------- Barra fixa do pedido e atalho do WhatsApp
  var waNaTela = false, montadorNaTela = false;
  function barra() {
    var mostrar = escolhidos.length > 0 && !waNaTela;
    $("barra").hidden = !mostrar;
    $("fab").classList.toggle("some", mostrar || montadorNaTela);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { waNaTela = es[0].isIntersecting; barra(); }, { threshold: 0.35 }).observe($("wa"));
    new IntersectionObserver(function (es) { montadorNaTela = es[0].isIntersecting; barra(); }, { rootMargin: "-30% 0px -30% 0px" }).observe($("orcamento"));
  }
  $("barraBtn").addEventListener("click", function (e) { e.preventDefault(); rolar($("wa"), "center"); });

  // ---------- Eventos do montador
  function grupo(id, attr, aoMudar) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      Som.toque(); marcarGrupo(id, attr, b.getAttribute(attr)); aoMudar(b.getAttribute(attr)); atualizar();
    });
  }
  grupo("pag", "data-pag", function (v) { pag = v; $("blocoCartao").hidden = v !== "cartao"; });
  grupo("meio", "data-meio", function (v) { meio = v; });
  elNome.addEventListener("input", function () { atualizar(); });
  elEnviar.addEventListener("click", enviar);
  $("limpar").addEventListener("click", limpar);

  // ---------- Vitrine: abas e cards que levam ao montador
  var abas = [].slice.call(document.querySelectorAll('[role="tab"]'));
  function abrirAba(t, foco) {
    abas.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1;
      $(x.getAttribute("aria-controls")).hidden = !on;
    });
    pilula(t);
    if (foco) t.focus();
  }
  var tabl = document.querySelector(".abas"), fundo = tabl ? tabl.querySelector(".abaFundo") : null;
  function pilula(t) {
    if (!fundo || !t || !t.offsetWidth) return;
    fundo.style.width = t.offsetWidth + "px"; fundo.style.height = t.offsetHeight + "px";
    fundo.style.transform = "translate(" + t.offsetLeft + "px," + t.offsetTop + "px)";
    tabl.classList.add("pilula");
  }
  function abaAtual() { return abas.filter(function (x) { return x.getAttribute("aria-selected") === "true"; })[0]; }
  // Mede a aba só quando o navegador estiver livre: medir na carga trava o primeiro toque em celular simples.
  (window.requestIdleCallback || function (f) { return setTimeout(f, 300); })(function () {
    pilula(abaAtual());
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (tabl) tabl.classList.add("pronta"); }); });
  });
  var rz = 0;
  window.addEventListener("resize", function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(function () { pilula(abaAtual()); }); });
  abas.forEach(function (t, i) {
    t.addEventListener("click", function () { if (t.getAttribute("aria-selected") !== "true") Som.toque(); abrirAba(t); });
    t.addEventListener("keydown", function (e) {
      var j = -1;
      if (e.key === "ArrowRight") j = (i + 1) % abas.length;
      else if (e.key === "ArrowLeft") j = (i - 1 + abas.length) % abas.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = abas.length - 1;
      if (j > -1) { e.preventDefault(); abrirAba(abas[j], true); }
    });
  });
  // Atalhos da abertura e botões dos cards: abrem o montador na categoria (e no modelo, quando o card diz qual)
  [].forEach.call(document.querySelectorAll(".cBtn, .atalho"), function (b) {
    b.addEventListener("click", function () {
      var cat = catPorId(b.getAttribute("data-cat")), modelo = b.getAttribute("data-m");
      if (!cat) return;
      aberta = cat.id; modeloAberto = null;
      var m = modelo ? cat.modelos.filter(function (x) { return x.n === modelo; })[0] : null;
      var add = false;
      if (m && temPainel(m)) modeloAberto = m.n;
      else if (m && pos(nomeItem(m, cat)) < 0) { escolhidos.push({ n: nomeItem(m, cat), cat: cat.id, base: m.n, nac: !!m.nac }); add = true; }
      desenharCats(); desenharModelos(); atualizar(add);
      if (add) Som.poe(escolhidos.length); else Som.toque();
      rolar(modeloAberto ? $("opcoes") : $("passo2"), modeloAberto ? "center" : "start");
    });
  });

  // ---------- Botão de som (fica guardado no aparelho)
  (function () {
    var el = $("som"); if (!el) return;
    function marcar() { var on = Som.ligado(); el.setAttribute("aria-pressed", on ? "true" : "false"); el.title = on ? "Desligar os sons" : "Ligar os sons"; }
    marcar();
    el.addEventListener("click", function () { Som.ligar(!Som.ligado()); marcar(); Som.toque(); });
  })();

  // ---------- Loja aberta ou fechada agora (horário de Brasília)
  (function () {
    var alvo = $("status"); if (!alvo || !window.Intl) return;
    var DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    var fmt = null;
    function agora() {
      var o = {};
      fmt = fmt || new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false });
      fmt.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      return { d: DIAS[o.weekday], min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    }
    function faixa(d) { return d === 0 ? [540, 780] : [540, 1260]; }
    function h(m) { return Math.floor(m / 60) + "h"; }
    function tic() {
      var a = agora(), f = faixa(a.d), aberto = a.min >= f[0] && a.min < f[1];
      alvo.textContent = aberto ? "Aberto agora, fecha às " + h(f[1])
        : a.min < f[0] ? "Fechado agora, abre hoje às " + h(f[0])
        : "Fechado agora, abre amanhã às " + h(faixa((a.d + 1) % 7)[0]);
      alvo.classList.toggle("aberto", aberto);
    }
    // Não é urgente: calcula quando o navegador estiver livre, pra não atrasar o primeiro toque.
    (window.requestIdleCallback || function (f) { return setTimeout(f, 300); })(function () {
      try { tic(); setInterval(tic, 60000); } catch (e) { /* fica o horário fixo */ }
    });
  })();

  // ---------- Início
  carregar();
  marcarGrupo("pag", "data-pag", pag); marcarGrupo("meio", "data-meio", meio);
  $("blocoCartao").hidden = pag !== "cartao";
  desenharCats(); desenharVezes(); desenharModelos(); atualizar();
})();

/* Sinal "role para baixo": pílula no pé da tela que leva aos produtos e some ao rolar */
(function () {
  var b = document.getElementById("rolar"); if (!b) return;
  function ver() {
    var g = document.getElementById("produtos"), y = window.scrollY || 0;
    var perto = g && g.getBoundingClientRect().top < innerHeight * 0.85;
    b.classList.toggle("some", y > 160 || perto);
  }
  addEventListener("scroll", ver, { passive: true }); addEventListener("resize", ver); setTimeout(ver, 1200);
  b.addEventListener("click", function (e) {
    var g = document.getElementById("produtos"); if (!g) return; e.preventDefault();
    g.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); b.classList.add("some");
  });
})();
