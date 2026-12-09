/* =====================================================================
   DELÍCIAS DA LILI — APLICAÇÃO (vanilla JS, sem dependências)
   Rotas por hash, cardápios, carrinho de encomenda e configuradores.
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------ Utilitários ------------------------------ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const money = (n) =>
    "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  const slug = (s) =>
    String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");

  const icon = (id, cls) => `<svg class="icon${cls ? " " + cls : ""}" aria-hidden="true"><use href="#i-${id}"></use></svg>`;

  const formatDate = (iso) => {
    if (!iso) return "";
    const p = iso.split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  };

  const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  const openWA = (msg) => window.open(waLink(msg), "_blank", "noopener");

  /* ------------------------------ Toast ------------------------------ */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  /* ------------------------------ Carrinho ------------------------------ */
  const cart = [];
  let cartSeq = 0;

  function cartAdd({ id, nome, meta, preco, secao, qtd, obs, silent }) {
    const key = `${id}|${meta || ""}`;
    const qtdAdd = qtd || 1;
    const precoValido = Number.isFinite(preco) ? preco : null;
    const found = cart.find((c) => c.key === key);
    if (found) {
      found.qtd += qtdAdd;
      if (found.preco == null && precoValido != null) found.preco = precoValido;
      if (obs) found.obs = [found.obs, obs].filter(Boolean).join("\n");
    } else {
      cart.push({
        key,
        ref: ++cartSeq,
        id,
        nome,
        meta: meta || "",
        preco: precoValido,
        secao,
        qtd: qtdAdd,
        obs: obs || "",
      });
    }
    renderCart();
    if (!silent) toast(`${nome} adicionado à sacola`);
  }

  function cartTotal() {
    return cart.reduce((s, c) => s + (Number.isFinite(c.preco) ? c.preco * c.qtd : 0), 0);
  }

  function cartHasUnpricedItems() {
    return cart.some((c) => !Number.isFinite(c.preco));
  }

  function cartCount() {
    return cart.reduce((s, c) => s + c.qtd, 0);
  }

  function cartSections() {
    const map = new Map();
    cart.forEach((c) => {
      if (!map.has(c.secao)) map.set(c.secao, []);
      map.get(c.secao).push(c);
    });
    return map;
  }

  function buildCartMessage() {
    const linhas = ["Olá, Delícias da Lili! Quero fazer uma encomenda 🎂", ""];
    cartSections().forEach((itens, secao) => {
      linhas.push(`*${secao}*`);
      itens.forEach((c) => {
        const variacao = c.meta ? ` (${c.meta})` : "";
        const valor = Number.isFinite(c.preco) ? money(c.preco * c.qtd) : "valor a confirmar";
        linhas.push(`• ${c.qtd}x ${c.nome}${variacao} – ${valor}`);
        if (c.obs) linhas.push(`   Obs: ${c.obs.replace(/\n/g, "\n   ")}`);
      });
      linhas.push("");
    });
    linhas.push(`*${cartHasUnpricedItems() ? "Subtotal dos itens com preço informado" : "Total estimado"}:* ${money(cartTotal())} (sujeito a confirmação)`);
    if (cartHasUnpricedItems()) linhas.push("Alguns produtos estão sem preço definido e precisam de confirmação.");

    const nome = $("#cart-nome").value.trim();
    const data = $("#cart-data").value;
    const modo = ($('input[name="entrega"]:checked') || {}).value || "Retirada na loja";
    const endereco = $("#cart-endereco").value.trim();
    const obs = $("#cart-obs").value.trim();

    if (nome) linhas.push(`*Nome:* ${nome}`);
    if (data) linhas.push(`*Data desejada:* ${formatDate(data)}`);
    linhas.push(`*Retirada/Entrega:* ${modo}${modo === "Entrega" && endereco ? " – " + endereco : ""}`);
    if (obs) linhas.push(`*Observações:* ${obs}`);
    return linhas.join("\n");
  }

  function renderCart() {
    const n = cartCount();
    const total = cartTotal();
    $$("[data-cart-count]").forEach((b) => {
      b.textContent = n;
      b.hidden = n === 0;
    });
    $("[data-cart-total]").textContent = money(total);
    const totalLabel = $("[data-cart-total-label]");
    if (totalLabel) totalLabel.textContent = cartHasUnpricedItems() ? "Subtotal com preços definidos" : "Total estimado";
    const send = $("[data-cart-send]");
    send.disabled = cart.length === 0;

    const box = $("#cart-itens");
    if (!cart.length) {
      box.innerHTML = `<div class="cart-empty">${icon("bag")}<p>Sua sacola está vazia.</p><p>Escolha os produtos no cardápio e toque em “Adicionar à sacola”.</p></div>`;
      return;
    }

    box.innerHTML = cart
      .map(
        (c) => `
      <div class="citem" data-ref="${c.ref}">
        <div class="citem__top">
          <div>
            <p class="citem__name">${esc(c.nome)}</p>
            <p class="citem__meta">${esc(c.secao)}${c.meta ? " · " + esc(c.meta) : ""}</p>
          </div>
          <span class="citem__price">${Number.isFinite(c.preco) ? money(c.preco * c.qtd) : "A confirmar"}</span>
        </div>
        <div class="citem__tools">
          <div class="qty" role="group" aria-label="Quantidade de ${esc(c.nome)}">
            <button class="qty__btn" type="button" data-cart-qty="-1" data-ref="${c.ref}" aria-label="Diminuir">${icon("minus")}</button>
            <span class="qty__val">${c.qtd}</span>
            <button class="qty__btn" type="button" data-cart-qty="1" data-ref="${c.ref}" aria-label="Aumentar">${icon("plus")}</button>
          </div>
          <button class="citem__obs-toggle" type="button" data-obs-toggle="${c.ref}">${c.obs ? "Editar observação" : "Adicionar observação"}</button>
          <button class="citem__del" type="button" data-cart-del="${c.ref}" aria-label="Remover ${esc(c.nome)}">${icon("close")}</button>
        </div>
        <textarea class="citem__obs" rows="2" data-obs-input="${c.ref}" placeholder="Observação do item" ${c.obs ? "" : "hidden"}>${esc(c.obs)}</textarea>
      </div>`
      )
      .join("");
  }

  function openCart() {
    const drawer = $("#drawer-cart");
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    const bd = $(".drawer-backdrop");
    bd.hidden = false;
    requestAnimationFrame(() => bd.classList.add("is-open"));
    document.body.classList.add("modal-open");
    setTimeout(() => $("#drawer-cart .icon-btn").focus(), 60);
  }

  function closeCart() {
    const drawer = $("#drawer-cart");
    if (drawer.contains(document.activeElement)) document.activeElement.blur();
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    const bd = $(".drawer-backdrop");
    bd.classList.remove("is-open");
    setTimeout(() => (bd.hidden = true), 220);
    document.body.classList.remove("modal-open");
  }

  /* ------------------------------ Mensagens de item ------------------------------ */
  function itemPrice(item, variacao) {
    if (variacao && variacao.preco != null) return variacao.preco;
    return item.preco;
  }

  function itemVariationLabel(item, variacao) {
    if (!variacao) return item.variacao || "";
    return variacao.label;
  }

  function messagePedir(item, variacao) {
    const preco = itemPrice(item, variacao);
    const meta = itemVariationLabel(item, variacao);
    const titulo = `${item.nome}${meta ? ` (${meta})` : ""}`;
    const valor = item.consultar ? "" : ` – ${money(preco)}`;
    return `Olá, Delícias da Lili! Gostaria de encomendar: *${titulo}*${valor}. Quantidade: 1. Data desejada: ____. Retirada ou entrega: ____. Nome: ____`;
  }

  function messageConsultar(item, variacao) {
    const meta = itemVariationLabel(item, variacao);
    return `Olá, Delícias da Lili! Gostaria de consultar: *${item.nome}${meta ? ` (${meta})` : ""}*. Poderia me informar sabores, valores e disponibilidade?`;
  }

  function messageCafeteria(item, variacao) {
    const meta = itemVariationLabel(item, variacao);
    const preco = itemPrice(item, variacao);
    return `Olá, Delícias da Lili! Vi no cardápio da cafeteria: *${item.nome}${meta ? ` (${meta})` : ""}*${
      item.consultar ? "" : ` – ${money(preco)}`
    }. Poderia confirmar a disponibilidade?`;
  }

  /* ------------------------------ Fábricas de HTML ------------------------------ */
  const tagsHtml = (tags) =>
    (tags || [])
      .map((t) => {
        const cls = /zero/.test(t) ? "tag tag--zero" : /natal|especial/.test(t) ? "tag tag--natal" : "tag";
        return `<span class="${cls}">${esc(t)}</span>`;
      })
      .join("");

  function mediaHtml(item) {
    if (item.imagem) {
      return `<div class="pcard__media"><img src="${esc(item.imagem)}" alt="${esc(item.nome)}" loading="lazy"></div>`;
    }
    return `<div class="pcard__media" aria-hidden="true"><svg class="pcard__seal"><use href="#i-cake"></use></svg></div>`;
  }

  function productCard(item, secao, opts) {
    const o = opts || {};
    const varia = item.variacoes && item.variacoes.length;
    const precoInicial = varia ? item.variacoes[0].preco : item.preco;
    const priceText = item.consultar
      ? precoInicial != null
        ? `<span class="pcard__from">a partir de</span> ${money(precoInicial)}`
        : "Consultar"
      : money(precoInicial);

    const selectId = `var-${item.id}`;
    const selectHtml = varia
      ? `<label class="sr-only" for="${selectId}">Variação de ${esc(item.nome)}</label>
         <select class="select" id="${selectId}" data-var="${item.id}">
           ${item.variacoes
             .map((v, i) => `<option value="${i}">${esc(v.label)} · ${money(v.preco)}</option>`)
             .join("")}
         </select>`
      : "";

    const botoes = `<button class="btn btn--primary btn--sm" type="button" data-add="${item.id}">${icon("plus")} Adicionar à sacola</button>`;

    return `
      <article class="pcard" data-item="${item.id}" data-secao="${esc(secao)}">
        ${mediaHtml(item)}
        <div class="pcard__body">
          ${item.tags && item.tags.length ? `<div class="pcard__tags">${tagsHtml(item.tags)}</div>` : ""}
          <h3 class="pcard__name">${esc(item.nome)}</h3>
          ${item.descricao ? `<p class="pcard__desc">${esc(item.descricao)}</p>` : ""}
          ${selectHtml}
          <div class="pcard__price"><span class="price" data-price="${item.id}">${priceText}</span></div>
          <div class="pcard__actions">${botoes}</div>
        </div>
      </article>`;
  }

  function compactItem(item, secao, opts) {
    const o = opts || {};
    const varia = item.variacoes && item.variacoes.length;
    const preco = varia ? item.variacoes[0].preco : item.preco;
    const prefixo = o.prefixo || "";
    const valorTxt = item.consultar
      ? preco != null
        ? `<span class="price">a partir de ${money(preco)}</span>`
        : `<span class="price">Consultar</span>`
      : `<span class="price" data-price="${item.id}">${prefixo}${money(preco)}</span>`;

    const selectHtml = varia
      ? `<select class="select" data-var="${item.id}" aria-label="Variação de ${esc(item.nome)}" style="max-width:230px;margin-top:6px">
          ${item.variacoes.map((v, i) => `<option value="${i}">${esc(v.label)} · ${money(v.preco)}</option>`).join("")}
        </select>`
      : "";

    const acoes = `<button class="btn btn--ghost btn--xs" type="button" data-add="${item.id}">${icon("plus")} Adicionar</button>`;

    return `
      <article class="mitem" data-item="${item.id}" data-secao="${esc(secao)}" data-prefixo="${esc(prefixo)}">
        <div class="mitem__main">
          <h3 class="mitem__name">${esc(item.nome)}${item.variacao ? `<span class="mitem__size">${esc(item.variacao)}</span>` : ""}</h3>
          ${item.descricao ? `<p class="mitem__desc">${esc(item.descricao)}</p>` : ""}
          ${item.tags && item.tags.length ? `<div class="pcard__tags" style="margin-top:6px">${tagsHtml(item.tags)}</div>` : ""}
          ${selectHtml}
        </div>
        <div class="mitem__side">${valorTxt}${acoes}</div>
      </article>`;
  }

  function blockHtml(id, titulo, nota, conteudo, extraClass) {
    return `
      <section class="block ${extraClass || ""}" id="${id}">
        <div class="block__head">
          <h2 class="h3">${esc(titulo)}</h2>
          ${nota ? `<p class="block__note">${esc(nota)}</p>` : ""}
        </div>
        ${conteudo}
      </section>`;
  }

  /* Registro de itens por id, para os botões delegados */
  const ITEMS = new Map();
  function register(item, secao, tab) {
    ITEMS.set(item.id, { item, secao, tab });
  }

  /* ------------------------------ INÍCIO ------------------------------ */
  function renderInicio() {
    const cards = [
      { tab: "cafeteria", icon: "cake", titulo: "Cafeteria", desc: "Cafés coados na hora, cappuccinos, bolos, pães e tortinhas. Serve na loja.", more: "Ver o cardápio" },
      { tab: "encomendas", icon: "star", titulo: "Encomendas", desc: "Bolos de 1 a 4 andares, brigadeiros, lembrancinhas e presentes.", more: "Montar meu bolo" },
      { tab: "escolas", icon: "bag", titulo: "Escolas", desc: "Fatias e bolos embalados um a um, com adesivo personalizado.", more: "Calcular pedido" },
      { tab: "natal", icon: "leaf", titulo: "Natal 2026", desc: "Chocotones, guirlandas, kits e linha zero açúcar. Edição especial.", more: "Ver o Natal", natal: true },
      { tab: "corporativo", icon: "check", titulo: "Natal Corporativo", desc: "Brindes artesanais com tag da sua empresa e desconto por volume.", more: "Pedir orçamento" },
    ];
    $("#inicio-cards").innerHTML = cards
      .map(
        (c) => `
      <a class="navcard ${c.natal ? "navcard--natal" : ""}" href="#${c.tab}" data-tab="${c.tab}">
        <span class="navcard__icon">${icon(c.icon)}</span>
        <span class="navcard__title">${c.titulo}</span>
        <span class="navcard__desc">${c.desc}</span>
        <span class="navcard__more">${c.more} ${icon("arrow")}</span>
      </a>`
      )
      .join("");

    $("#galeria").innerHTML = GALERIA.map(
      (g) => `<img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" width="1000" height="1250">`
    ).join("");
  }

  /* ------------------------------ CAFETERIA ------------------------------ */
  const cafeState = { busca: "", secao: "todos", filtro: "todos" };

  function renderCafeteria() {
    const aviso = $("[data-cafe-aviso]");
    if (aviso) aviso.innerHTML = `${icon("clock")} ${esc(CAFETERIA.aviso)}`;

    const cafeChips = $("#cafe-chips");
    cafeChips.innerHTML = [
      `<button class="chip ${cafeState.secao === "todos" ? "is-active" : ""}" type="button" data-cafe-secao="todos" aria-pressed="${cafeState.secao === "todos"}">Todos</button>`,
      ...CAFETERIA.secoes.map((s) => `<button class="chip ${cafeState.secao === s.id ? "is-active" : ""}" type="button" data-cafe-secao="${s.id}" aria-pressed="${cafeState.secao === s.id}">${esc(s.titulo)}</button>`),
    ].join("");

    const cafeFiltros = $("#cafe-filtros");
    cafeFiltros.innerHTML = [
      `<button class="chip ${cafeState.filtro === "todos" ? "is-active" : ""}" type="button" data-filtro="todos" aria-pressed="${cafeState.filtro === "todos"}">Tudo</button>`,
      `<button class="chip ${cafeState.filtro === "zero" ? "is-active" : ""}" type="button" data-filtro="zero" aria-pressed="${cafeState.filtro === "zero"}">Zero açúcar</button>`,
    ].join("");

    // Os cliques são vinculados diretamente aos botões para garantir
    // que cada categoria realmente filtre a lista, sem depender do handler global.
    cafeChips.querySelectorAll("[data-cafe-secao]").forEach((button) => {
      button.addEventListener("click", () => {
        cafeState.secao = button.dataset.cafeSecao;
        cafeState.filtro = "todos";
        cafeChips.querySelectorAll("[data-cafe-secao]").forEach((chip) => {
          const active = chip === button;
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        cafeFiltros.querySelectorAll("[data-filtro]").forEach((chip) => {
          const active = chip.dataset.filtro === "todos";
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        drawCafeteria();
      });
    });

    cafeFiltros.querySelectorAll("[data-filtro]").forEach((button) => {
      button.addEventListener("click", () => {
        cafeState.filtro = button.dataset.filtro;
        cafeFiltros.querySelectorAll("[data-filtro]").forEach((chip) => {
          const active = chip === button;
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });
        drawCafeteria();
      });
    });

    CAFETERIA.secoes.forEach((s) => s.itens.forEach((i) => register(i, "Cafeteria", "cafeteria")));
    drawCafeteria();
  }

  function drawCafeteria() {
    const busca = cafeState.busca.toLowerCase().trim();
    const soZero = cafeState.filtro === "zero";
    const partes = [];

    CAFETERIA.secoes.forEach((s) => {
      if (cafeState.secao !== "todos" && cafeState.secao !== s.id) return;

      const itens = s.itens.filter((i) => {
        if (soZero && !(i.tags || []).some((t) => /zero/.test(t))) return false;
        if (!busca) return true;
        return (i.nome + " " + i.descricao + " " + s.titulo).toLowerCase().includes(busca);
      });
      if (!itens.length) return;
      const html = itens
        .map((i) => compactItem(i, "Cafeteria", { cart: false }))
        .join("");
      partes.push(blockHtml(`sec-${s.id}`, s.titulo, s.nota, `<div class="mitems">${html}</div>`));
    });

    $("#cafe-lista").innerHTML =
      partes.length
        ? partes.join("")
        : `<div class="empty" style="margin-top:24px">Nada encontrado para “${esc(cafeState.busca)}”. Tente outro nome ou fale com a gente no WhatsApp.</div>`;
  }

  /* ------------------------------ ENCOMENDAS ------------------------------ */
  const encSeeds = [
    { id: "montador", titulo: "Monte seu bolo" },
    { id: "brigadeiros", titulo: "Brigadeiros & trufas" },
    ...(LEMBRANCINHAS.some((i) => i.imagem) ? [{ id: "lembrancinhas", titulo: "Lembrancinhas" }] : []),
    ...(SOBREMESAS.some((i) => i.imagem) ? [{ id: "sobremesas", titulo: "Sobremesas" }] : []),
    { id: "presentear", titulo: "Para presentear" },
    { id: "kits", titulo: "Kits de presente" },
  ];

  function renderEncomendas() {
    $("#enc-chips").innerHTML = encSeeds
      .map(
        (s, i) =>
          `<button class="chip ${i === 0 ? "is-active" : ""}" type="button" data-jump="${s.id === "montador" ? "enc-montador" : "enc-" + s.id}">${esc(
            s.titulo
          )}</button>`
      )
      .join("");

    const brig = BRIGADEIROS.map((faixa) => {
      const itens = faixa.sabores
        .map((nome) =>
          compactItem(
            { id: `brig-${slug(nome)}`, nome: "Brigadeiro de " + nome, preco: faixa.preco, descricao: "", tags: [] },
            "Encomendas · Brigadeiros & trufas",
            { cart: true, prefixo: "25 un · " }
          )
        )
        .join("");
      return `<div class="calc__block"><p class="calc__label">${esc(faixa.faixa)}</p><div class="mitems">${itens}</div></div>`;
    }).join("");

    const trufas = TRUFAS.sabores
      .map((nome) =>
        compactItem(
          { id: `trufa-${slug(nome)}`, nome: "Trufa de " + nome, preco: TRUFAS.preco, descricao: "", tags: [] },
          "Encomendas · Brigadeiros & trufas",
          { cart: true, prefixo: "25 un · " }
        )
      )
      .join("");

    // Registra os itens gerados de brigadeiros e trufas
    BRIGADEIROS.forEach((faixa) =>
      faixa.sabores.forEach((nome, idx) =>
        register(
          { id: `brig-${slug(nome)}`, nome: "Brigadeiro de " + nome, preco: faixa.preco, descricao: "", tags: ["25 unidades"] },
          "Encomendas · Brigadeiros & trufas",
          "encomendas"
        )
      )
    );
    TRUFAS.sabores.forEach((nome) =>
      register(
        { id: `trufa-${slug(nome)}`, nome: "Trufa de " + nome, preco: TRUFAS.preco, descricao: "", tags: ["25 unidades"] },
        "Encomendas · Brigadeiros & trufas",
        "encomendas"
      )
    );

    const lembrancasComFoto = LEMBRANCINHAS.filter((i) => i.imagem);
    const lembrancas = lembrancasComFoto.map((i) => productCard(i, "Encomendas · Lembrancinhas")).join("");
    lembrancasComFoto.forEach((i) => register(i, "Encomendas · Lembrancinhas", "encomendas"));

    const sobremesasComFoto = SOBREMESAS.filter((i) => i.imagem);
    const sobremesas = sobremesasComFoto.map((i) => productCard(i, "Encomendas · Sobremesas")).join("");
    sobremesasComFoto.forEach((i) => register(i, "Encomendas · Sobremesas", "encomendas"));

    const presentes = PRESENTEAR.map((i) => compactItem(i, "Encomendas · Para presentear", { cart: true })).join("");
    PRESENTEAR.forEach((i) => register(i, "Encomendas · Para presentear", "encomendas"));

    const embalagens = EMBALAGENS.map((i) => compactItem(i, "Encomendas · Embalagens", { cart: true })).join("");
    EMBALAGENS.forEach((i) => register(i, "Encomendas · Embalagens", "encomendas"));

    const kits = KITS_ENCOMENDA.map(
      (k) => `
      <article class="kit kit--plain">
        <div class="kit__top"><h3 class="kit__name">${esc(k.nome)}</h3><span class="kit__price">${money(k.preco)}</span></div>
        <p class="kit__desc">${esc(k.itens)}</p>
        <div class="kit__actions">
          <button class="btn btn--primary btn--sm" type="button" data-add-kit="${k.id}">${icon("plus")} Adicionar à sacola</button>
        </div>
      </article>`
    ).join("");
    KITS_ENCOMENDA.forEach((k) => register({ id: k.id, nome: k.nome, preco: k.preco, descricao: k.itens }, "Encomendas · Kits", "encomendas"));

    $("#enc-conteudo").innerHTML = `
      <section class="block" id="enc-montador">
        <div class="block__head"><h2 class="h3">Monte seu bolo</h2>
        <p class="block__note">Escolha 1 massa, 2 recheios e 1 cobertura. O que for especial soma ao preço base.</p></div>
        <div class="builder" id="builder"></div>
      </section>

      <section class="block" id="enc-brigadeiros">
        <div class="block__head"><h2 class="h3">Brigadeiros & trufas</h2>
        <p class="block__note">Venda por 25 unidades. Cada sabor é uma caixinha de 25.</p></div>
        ${brig}
        <div class="calc__block" style="margin-top:20px"><p class="calc__label">${esc(TRUFAS.faixa)}</p><div class="mitems">${trufas}</div></div>
      </section>

      ${lembrancas ? blockHtml("enc-lembrancinhas", "Lembrancinhas", "Mini Naked, cupcakes, alfajor e pirulitos para festas e lembranças.", `<div class="pgrid">${lembrancas}</div>`) : ""}
      ${sobremesas ? blockHtml("enc-sobremesas", "Sobremesas", "", `<div class="pgrid">${sobremesas}</div>`) : ""}
      ${blockHtml("enc-presentear", "Para presentear", "Escolha os itens e as embalagens. Montamos o presente para você.", `<div class="mitems">${presentes}</div><div class="block__head" style="margin-top:24px"><h3 class="h3" style="font-size:1.1rem">Embalagens</h3></div><div class="mitems">${embalagens}</div>`)}
      ${blockHtml("enc-kits", "Kits de presente", "Prontos para presentear, com embalagem caprichada.", `<div class="pgrid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">${kits}</div>`)}
    `;

    renderBuilder();
  }

  /* ------------------------------ MONTADOR DE BOLO ------------------------------ */
  const builderState = {
    tipo: "A",
    step: 1,
    A: novoEstadoBolo(),
    B: novoEstadoBolo(),
    C: novoEstadoBolo(),
  };

  function novoEstadoBolo() {
    return {
      tamanho: null,
      massa: null,
      recheios: [],
      cobertura: null,
      adicionais: [],
      frase: false,
      papelaria: false,
      nome: "",
      data: "",
      entrega: "Retirada na loja",
      endereco: "",
      obs: "",
      convidados: "",
    };
  }

  const STEP_NOMES = ["Tamanho", "Massa", "Recheios", "Cobertura", "Decoração", "Detalhes"];

  function bolo() {
    return BOLOS[builderState.tipo];
  }
  function boloState() {
    return builderState[builderState.tipo];
  }

  function tamanhoAtual() {
    const b = bolo();
    const s = boloState();
    return b.tamanhos.find((t) => t.id === s.tamanho) || null;
  }

  function precoBolo() {
    const b = bolo();
    const s = boloState();
    const t = tamanhoAtual();
    if (!t) return { total: 0, rows: [] };
    const i = b.tamanhos.indexOf(t);
    const rows = [{ nome: `Bolo · ${t.label} (${t.detalhe})`, valor: t.preco }];
    let total = t.preco;

    if (s.massa && b.massas.especiais.includes(s.massa)) {
      const add = b.adicionais.find((a) => a.id === "massaEspecial");
      if (add) {
        rows.push({ nome: `Massa especial · ${s.massa}`, valor: add.valores[i] });
        total += add.valores[i];
      }
    }

    const especiais = b.recheiosEspeciais || [];
    const especiaisEscolhidos = s.recheios.filter((r) => especiais.includes(r));
    if (especiaisEscolhidos.length) {
      const add = b.adicionais.find((a) => a.id === "recheiosEspeciais");
      if (add) {
        especiaisEscolhidos.forEach((r) => {
          rows.push({ nome: `Recheio especial · ${r}`, valor: add.valores[i] });
          total += add.valores[i];
        });
      }
    }

    b.adicionais.forEach((a) => {
      if (a.id === "massaEspecial" || a.id === "recheiosEspeciais") return;
      if (s.adicionais.includes(a.id)) {
        rows.push({ nome: a.nome, valor: a.valores[i] });
        total += a.valores[i];
      }
    });

    b.extrasFixos.forEach((e) => {
      if (s[e.id]) {
        rows.push({ nome: e.nome + (e.detalhe ? ` (${e.detalhe})` : ""), valor: e.preco });
        total += e.preco;
      }
    });

    return { total, rows };
  }

  function resumoBoloTexto() {
    const b = bolo();
    const s = boloState();
    const t = tamanhoAtual();
    const linhas = [
      `Olá, Delícias da Lili! Quero encomendar um bolo 🎂`,
      "",
      `*${b.titulo}*`,
      `*Tamanho:* ${t ? `${t.label} (${t.detalhe})` : "a definir"}`,
      `*Massa:* ${s.massa || "a definir"}`,
      `*Recheios:* ${s.recheios.length ? s.recheios.join(", ") : "a definir"}`,
      `*Cobertura:* ${s.cobertura || "a definir"}`,
    ];
    const adicionais = b.adicionais.filter((a) => s.adicionais.includes(a.id)).map((a) => a.nome);
    if (adicionais.length) linhas.push(`*Decoração e extras:* ${adicionais.join(", ")}`);
    if (s.frase) linhas.push(`*Frase/desenho:* sim`);
    if (s.papelaria) linhas.push(`*Papelaria:* sim`);
    if (b.convidados && s.convidados) linhas.push(`*Convidados:* ${s.convidados}`);
    if (s.data) linhas.push(`*Data desejada:* ${formatDate(s.data)}`);
    linhas.push(`*Retirada/Entrega:* ${s.entrega}${s.entrega === "Entrega" && s.endereco ? " – " + s.endereco : ""}`);
    if (s.nome) linhas.push(`*Nome:* ${s.nome}`);
    if (s.obs) linhas.push(`*Observações:* ${s.obs}`);
    const { total } = precoBolo();
    linhas.push(`*Total estimado:* ${money(total)} (sujeito a confirmação)`);
    return linhas.join("\n");
  }

  function renderBuilder() {
    const b = bolo();
    const s = boloState();
    const wrap = $("#builder");
    if (!wrap) return;

    wrap.innerHTML = `
      <div class="builder__head">
        <div class="segmented" role="group" aria-label="Tipo de bolo">
          ${Object.values(BOLOS)
            .map(
              (x) =>
                `<button class="segmented__btn ${x.id === builderState.tipo ? "is-active" : ""}" type="button" data-tipo="${x.id}">${esc(x.aba)}</button>`
            )
            .join("")}
        </div>
        <div>
          <h3 class="builder__title">${esc(b.titulo)}</h3>
          <p class="builder__sub">${esc(b.resumo)}</p>
        </div>
      </div>
      <ol class="bsteps" aria-label="Etapas do pedido">
        ${STEP_NOMES.map((n, i) => {
          const step = i + 1;
          return `<li><button class="bstep ${builderState.step === step ? "is-active" : ""}" type="button" data-step="${step}"><span class="bstep__n">${step}</span>${n}</button></li>`;
        }).join("")}
      </ol>
      <div class="builder__grid">
        <div class="builder__main">
          ${stepTamanho(b)}
          ${stepMassa(b)}
          ${stepRecheios(b)}
          ${stepCobertura(b)}
          ${stepDeco(b)}
          ${stepDetalhes(b)}
        </div>
        <aside class="summary" aria-live="polite">
          <h3 class="summary__title">Seu bolo</h3>
          <div class="summary__rows" id="bolo-resumo"></div>
          <div class="summary__total"><span>Total estimado</span><strong id="bolo-total">${money(0)}</strong></div>
          <p class="summary__hint">Valor estimado, sujeito a confirmação no WhatsApp.</p>
          <div class="summary__actions">
            <button class="btn btn--primary btn--block" type="button" data-bolo-add>${icon("plus")} Adicionar bolo à sacola</button>
          </div>
        </aside>
      </div>
    `;

    syncBuilder();
  }

  function panel(title, hint, conteudo, step) {
    return `
      <div class="builder__panel" data-panel="${step}" ${builderState.step === step ? "" : "hidden"}>
        <h4 class="panel__title">${title}</h4>
        ${hint ? `<p class="panel__hint">${hint}</p>` : ""}
        ${conteudo}
        <div class="panel__foot">
          ${step > 1 ? `<button class="btn btn--ghost btn--sm" type="button" data-step="${step - 1}">Voltar</button>` : ""}
          ${step < 6 ? `<button class="btn btn--primary btn--sm" type="button" data-step="${step + 1}">Continuar</button>` : ""}
        </div>
      </div>`;
  }

  function stepTamanho(b) {
    const s = boloState();
    return panel(
      "Comece pelo tamanho",
      "Escolha quantas fatias você precisa. Bolos de 2 andares têm a medida de cada andar.",
      `<div class="opts">
        ${b.tamanhos
          .map(
            (t) => `
          <label class="opt">
            <input type="radio" name="tamanho" value="${t.id}" ${s.tamanho === t.id ? "checked" : ""}>
            <span class="opt__box"><span class="opt__name">${esc(t.label)}</span><span class="opt__meta">${esc(t.detalhe)} · ${money(t.preco)}</span></span>
          </label>`
          )
          .join("")}
      </div>`,
      1
    );
  }

  function stepMassa(b) {
    const s = boloState();
    const especial = b.adicionais.find((a) => a.id === "massaEspecial");
    const i = Math.max(0, b.tamanhos.findIndex((t) => t.id === s.tamanho));
    const todas = [
      ...b.massas.classicas.map((m) => ({ nome: m, extra: 0 })),
      ...b.massas.especiais.map((m) => ({ nome: m, extra: especial ? especial.valores[i] : 0 })),
    ];
    return panel(
      "Escolha a massa",
      `Uma massa por bolo. A massa especial soma ao valor conforme o tamanho.`,
      `<div class="opts">
        ${todas
          .map(
            (m) => `
          <label class="opt">
            <input type="radio" name="massa" value="${esc(m.nome)}" ${s.massa === m.nome ? "checked" : ""}>
            <span class="opt__box">
              <span class="opt__name">${esc(m.nome)}</span>
              <span class="opt__meta ${m.extra ? "opt__meta--plus" : ""}">${m.extra ? "+ " + money(m.extra) : "Incluída"}</span>
            </span>
          </label>`
          )
          .join("")}
      </div>`,
      2
    );
  }

  function stepRecheios(b) {
    const s = boloState();
    const i = Math.max(0, b.tamanhos.findIndex((t) => t.id === s.tamanho));
    const especial = b.adicionais.find((a) => a.id === "recheiosEspeciais");
    const opcao = (nome, extra) => `
      <label class="opt opt--small">
        <input type="checkbox" name="recheio" value="${esc(nome)}" ${s.recheios.includes(nome) ? "checked" : ""}>
        <span class="opt__box">
          <span class="opt__name">${esc(nome)}</span>
          ${extra ? `<span class="opt__meta opt__meta--plus">+ ${money(extra)}</span>` : `<span class="opt__meta">Recheio da casa</span>`}
        </span>
      </label>`;
    return panel(
      "Escolha 2 recheios",
      "Dois recheios estão incluídos. Recheios especiais somam ao valor.",
      `<p class="calc__label" style="margin-bottom:6px">Recheios da casa</p>
       <div class="opts">${b.recheiosCasa.map((r) => opcao(r, 0)).join("")}</div>
       <p class="calc__label" style="margin:18px 0 6px">Recheios especiais</p>
       <div class="opts">${b.recheiosEspeciais.map((r) => opcao(r, especial ? especial.valores[i] : 0)).join("")}</div>`,
      3
    );
  }

  function stepCobertura(b) {
    const s = boloState();
    return panel(
      "Escolha a cobertura",
      "Uma cobertura por bolo.",
      `<div class="opts">
        ${b.coberturas
          .map(
            (c) => `
          <label class="opt">
            <input type="radio" name="cobertura" value="${esc(c)}" ${s.cobertura === c ? "checked" : ""}>
            <span class="opt__box"><span class="opt__name">${esc(c)}</span></span>
          </label>`
          )
          .join("")}
      </div>`,
      4
    );
  }

  function stepDeco(b) {
    const s = boloState();
    const i = Math.max(0, b.tamanhos.findIndex((t) => t.id === s.tamanho));
    const adicionais = b.adicionais.filter((a) => a.id !== "massaEspecial" && a.id !== "recheiosEspeciais");
    return panel(
      "Ingredientes especiais e decorações",
      "Opcional. Marque o que você quer no seu bolo.",
      `<div class="opts">
        ${adicionais
          .map(
            (a) => `
          <label class="opt">
            <input type="checkbox" name="adicional" value="${a.id}" ${s.adicionais.includes(a.id) ? "checked" : ""}>
            <span class="opt__box">
              <span class="opt__name">${esc(a.nome)}</span>
              <span class="opt__meta opt__meta--plus">+ ${money(a.valores[i])}${a.detalhe ? " · " + esc(a.detalhe) : ""}</span>
            </span>
          </label>`
          )
          .join("")}
        ${b.extrasFixos
          .map(
            (e) => `
          <label class="opt">
            <input type="checkbox" name="extra" value="${e.id}" ${s[e.id] ? "checked" : ""}>
            <span class="opt__box">
              <span class="opt__name">${esc(e.nome)}</span>
              <span class="opt__meta opt__meta--plus">+ ${money(e.preco)}${e.detalhe ? " · " + esc(e.detalhe) : ""}</span>
            </span>
          </label>`
          )
          .join("")}
      </div>
      <p class="panel__hint" style="margin-top:14px">${b.consultar
        .map((c) => `${icon("star")} ${esc(c)}: consultar valores no WhatsApp.`)
        .join(" ")}</p>`,
      5
    );
  }

  function stepDetalhes(b) {
    const s = boloState();
    return `
      <div class="builder__panel" data-panel="6" ${builderState.step === 6 ? "" : "hidden"}>
        <h4 class="panel__title">Data, entrega e resumo</h4>
        <p class="panel__hint">Confira as escolhas no quadro ao lado. O valor é estimado e confirmado no WhatsApp.</p>
        <div class="fields">
          <div class="field">
            <label for="bolo-nome">Seu nome</label>
            <input id="bolo-nome" type="text" data-bolo-field="nome" value="${esc(s.nome)}" placeholder="Como podemos te chamar?">
          </div>
          <div class="field">
            <label for="bolo-data">Data desejada</label>
            <input id="bolo-data" type="date" data-bolo-field="data" value="${esc(s.data)}">
          </div>
          ${
            b.convidados
              ? `<div class="field"><label for="bolo-conv">Número de convidados</label><input id="bolo-conv" type="text" inputmode="numeric" data-bolo-field="convidados" value="${esc(s.convidados)}" placeholder="Ex.: 180"></div>`
              : ""
          }
          <fieldset class="field field--radio field--full">
            <legend>Retirada ou entrega</legend>
            <label class="radio"><input type="radio" name="bolo-entrega" value="Retirada na loja" ${s.entrega === "Retirada na loja" ? "checked" : ""} data-bolo-entrega> Retirada na loja</label>
            <label class="radio"><input type="radio" name="bolo-entrega" value="Entrega" ${s.entrega === "Entrega" ? "checked" : ""} data-bolo-entrega> Entrega (combinar taxa)</label>
          </fieldset>
          <div class="field field--full" ${s.entrega === "Entrega" ? "" : "hidden"} data-bolo-endereco-field>
            <label for="bolo-end">Endereço de entrega</label>
            <input id="bolo-end" type="text" data-bolo-field="endereco" value="${esc(s.endereco)}" placeholder="Rua, número, bairro">
          </div>
          <div class="field field--full">
            <label for="bolo-obs">Frase do bolo e observações</label>
            <textarea id="bolo-obs" rows="2" data-bolo-field="obs" placeholder="Ex.: “Parabéns, Ana!”, restrições alimentares…">${esc(s.obs)}</textarea>
          </div>
        </div>
        <div class="panel__foot">
          <button class="btn btn--ghost btn--sm" type="button" data-step="5">Voltar</button>
        </div>
      </div>`;
  }

  function syncBuilder() {
    const b = bolo();
    const s = boloState();

    // Etapas concluídas
    $$("#builder .bstep").forEach((el) => {
      const n = Number(el.dataset.step);
      el.classList.toggle("is-active", n === builderState.step);
      el.classList.toggle("is-done", n < builderState.step);
    });
    $$("#builder .builder__panel").forEach((p) => {
      p.hidden = Number(p.dataset.panel) !== builderState.step;
    });

    // Limite de recheios
    const checks = $$('#builder input[name="recheio"]');
    checks.forEach((c) => {
      c.disabled = !c.checked && s.recheios.length >= 2;
    });

    // Resumo
    const { total, rows } = precoBolo();
    const resumo = $("#bolo-resumo");
    if (resumo) {
      const linhas = [];
      if (!tamanhoAtual()) {
        linhas.push(`<p class="summary__empty">Comece escolhendo o tamanho do bolo.</p>`);
      } else {
        rows.forEach((r, idx) => {
          linhas.push(
            `<div class="summary__row ${idx === 0 ? "summary__row--base" : "summary__row--add"}"><span>${esc(r.nome)}</span><span>${money(
              r.valor
            )}</span></div>`
          );
        });
        if (s.massa) linhas.push(`<div class="summary__row"><span>Massa</span><span>${esc(s.massa)}</span></div>`);
        if (s.recheios.length) linhas.push(`<div class="summary__row"><span>Recheios</span><span>${esc(s.recheios.join(", "))}</span></div>`);
        if (s.cobertura) linhas.push(`<div class="summary__row"><span>Cobertura</span><span>${esc(s.cobertura)}</span></div>`);
        if (s.data) linhas.push(`<div class="summary__row"><span>Data</span><span>${formatDate(s.data)}</span></div>`);
      }
      resumo.innerHTML = linhas.join("");
    }
    const totalEl = $("#bolo-total");
    if (totalEl) totalEl.textContent = money(total);

    const addBtn = $("#builder [data-bolo-add]");
    if (addBtn) addBtn.innerHTML = `${icon("plus")} Adicionar bolo à sacola`;
  }

  /* ------------------------------ ESCOLAS ------------------------------ */
  const escState = {
    produto: ESCOLAS.produtos[0].id,
    massa: ESCOLAS.produtos[0].massas.classicas[0],
    recheios: [],
    qty: 10,
    adesivo: true,
    texto: "",
    escola: "",
    data: "",
    nome: "",
  };

  function escolaProduto() {
    return ESCOLAS.produtos.find((p) => p.id === escState.produto) || ESCOLAS.produtos[0];
  }

  function escolaTotal() {
    const p = escolaProduto();
    const unit = p.precos[escState.massa] || 0;
    return escState.qty * unit + (escState.adesivo ? escState.qty * ESCOLAS.adesivo : 0);
  }

  function renderEscolas() {
    const p = escolaProduto();
    const cards = ESCOLAS.produtos
      .filter((prod) => Array.isArray(prod.imagens) && prod.imagens.length > 0)
      .map((prod) => {
        const menor = Math.min(...Object.values(prod.precos));
        const fotos = prod.imagens.slice(0, 2).map((src, index) =>
          `<img src="${esc(encodeURI(src))}" alt="${esc(prod.nome)} — foto ${index + 1}" loading="lazy">`
        ).join("");
        return `
        <article class="pcard">
          <div class="pcard__media pcard__media--duo">${fotos}</div>
          <div class="pcard__body">
            <div class="pcard__tags"><span class="tag tag--soft">Mínimo 10 unidades</span></div>
            <h3 class="pcard__name">${esc(prod.nome)}</h3>
            <p class="pcard__desc">${esc(prod.descricao)}</p>
            <div class="pcard__price"><span class="price">a partir de ${money(menor)}</span></div>
          </div>
        </article>`;
      })
      .join("");

    $("#esc-calc").innerHTML = `
      <div class="pgrid" style="margin-bottom:32px">${cards}</div>
      <div class="calc" id="esc-calculadora">
        <div class="calc__head">
          <h2 class="calc__title">Calculadora de pedido escolar</h2>
          <p class="calc__sub">Monte a encomenda e veja o total estimado na hora. O adesivo personalizado sai por ${money(ESCOLAS.adesivo)} a unidade.</p>
        </div>
        <div class="calc__grid">
          <div class="calc__form" id="esc-form"></div>
          <aside class="summary">
            <h3 class="summary__title">Resumo do pedido</h3>
            <div class="summary__rows" id="esc-resumo"></div>
            <div class="summary__total"><span>Total estimado</span><strong id="esc-total">${money(0)}</strong></div>
            <p class="summary__hint">Sujeito a confirmação. Mínimo de ${ESCOLAS.minimo} unidades.</p>
            <div class="summary__actions">
              <button class="btn btn--primary btn--block" type="button" data-esc-add>${icon("plus")} Adicionar à sacola</button>
            </div>
          </aside>
        </div>
      </div>`;

    drawEscolaForm();
  }

  function drawEscolaForm() {
    const p = escolaProduto();
    const form = $("#esc-form");
    if (!form) return;

    form.innerHTML = `
      <div class="calc__block">
        <span class="calc__label">Produto</span>
        <div class="segmented" role="group" aria-label="Produto escolar">
          ${ESCOLAS.produtos
            .map(
              (x) =>
                `<button class="segmented__btn ${x.id === escState.produto ? "is-active" : ""}" type="button" data-esc-produto="${x.id}">${esc(x.nome)}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="calc__block">
        <span class="calc__label">Massa</span>
        <div class="opts">
          ${Object.keys(p.precos)
            .map(
              (m) => `
            <label class="opt opt--small">
              <input type="radio" name="esc-massa" value="${esc(m)}" ${escState.massa === m ? "checked" : ""}>
              <span class="opt__box"><span class="opt__name">${esc(m)}</span><span class="opt__meta">${money(p.precos[m])} /un</span></span>
            </label>`
            )
            .join("")}
        </div>
      </div>

      <div class="calc__block">
        <span class="calc__label">${p.recheioLabel === "recheios" ? "Recheios (1 ou 2)" : "Coberturas (1 ou 2)"}</span>
        <div class="opts">
          ${p.recheios
            .map(
              (r) => `
            <label class="opt opt--small">
              <input type="checkbox" name="esc-recheio" value="${esc(r)}" ${escState.recheios.includes(r) ? "checked" : ""}>
              <span class="opt__box"><span class="opt__name">${esc(r)}</span></span>
            </label>`
            )
            .join("")}
        </div>
      </div>

      <div class="calc__block">
        <span class="calc__label">Quantidade de unidades</span>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <div class="qty">
            <button class="qty__btn" type="button" data-esc-qty="-1" aria-label="Diminuir quantidade">${icon("minus")}</button>
            <span class="qty__val">${escState.qty}</span>
            <button class="qty__btn" type="button" data-esc-qty="1" aria-label="Aumentar quantidade">${icon("plus")}</button>
          </div>
          <span class="pcard__from">Mínimo de ${ESCOLAS.minimo} unidades</span>
        </div>
      </div>

      <div class="calc__block">
        <label class="radio" style="margin:0 0 6px">
          <input type="checkbox" id="esc-adesivo" ${escState.adesivo ? "checked" : ""}> Adesivo personalizado (${money(ESCOLAS.adesivo)} /un)
        </label>
        <div class="fields" ${escState.adesivo ? "" : "hidden"}>
          <div class="field">
            <label for="esc-texto">Texto do adesivo</label>
            <input id="esc-texto" type="text" value="${esc(escState.texto)}" placeholder="Ex.: Obrigado pela presença – Rafael – 1 ano">
          </div>
          <div class="field">
            <label for="esc-escola">Nome da escola</label>
            <input id="esc-escola" type="text" value="${esc(escState.escola)}" placeholder="Onde a festa vai acontecer">
          </div>
        </div>
      </div>

      <div class="fields">
        <div class="field">
          <label for="esc-data">Data da festa</label>
          <input id="esc-data" type="date" value="${esc(escState.data)}">
        </div>
        <div class="field">
          <label for="esc-nome">Seu nome</label>
          <input id="esc-nome" type="text" value="${esc(escState.nome)}" placeholder="Responsável pela encomenda">
        </div>
      </div>
    `;

    syncEscola();
  }

  function syncEscola() {
    const p = escolaProduto();
    const unit = p.precos[escState.massa] || 0;
    const total = escolaTotal();

    $$('#esc-form input[name="esc-recheio"]').forEach((c) => {
      c.disabled = !c.checked && escState.recheios.length >= 2;
    });

    const resumo = $("#esc-resumo");
    if (resumo) {
      resumo.innerHTML = `
        <div class="summary__row summary__row--base"><span>${esc(p.nome)}</span><span>${money(unit)} /un</span></div>
        <div class="summary__row"><span>Massa</span><span>${esc(escState.massa)}</span></div>
        <div class="summary__row"><span>${p.recheioLabel === "recheios" ? "Recheios" : "Coberturas"}</span><span>${esc(
        escState.recheios.join(", ") || "a definir"
      )}</span></div>
        <div class="summary__row"><span>Quantidade</span><span>${escState.qty} un</span></div>
        ${
          escState.adesivo
            ? `<div class="summary__row summary__row--add"><span>Adesivo personalizado</span><span>${money(escState.qty * ESCOLAS.adesivo)}</span></div>`
            : ""
        }
        ${escState.escola ? `<div class="summary__row"><span>Escola</span><span>${esc(escState.escola)}</span></div>` : ""}
        ${escState.data ? `<div class="summary__row"><span>Data</span><span>${formatDate(escState.data)}</span></div>` : ""}`;
    }
    const totalEl = $("#esc-total");
    if (totalEl) totalEl.textContent = money(total);
  }

  function escolaMsg() {
    const p = escolaProduto();
    const linhas = [
      "Olá, Delícias da Lili! Quero encomendar para uma festa escolar 🎒",
      "",
      `*Produto:* ${p.nome}`,
      `*Massa:* ${escState.massa}`,
      `*${p.recheioLabel === "recheios" ? "Recheios" : "Coberturas"}:* ${escState.recheios.join(", ") || "a definir"}`,
      `*Quantidade:* ${escState.qty} unidades`,
      `*Adesivo personalizado:* ${escState.adesivo ? "sim" : "não"}${
        escState.adesivo && escState.texto ? ` – ${escState.texto}` : ""
      }`,
    ];
    if (escState.escola) linhas.push(`*Escola:* ${escState.escola}`);
    if (escState.data) linhas.push(`*Data da festa:* ${formatDate(escState.data)}`);
    if (escState.nome) linhas.push(`*Nome:* ${escState.nome}`);
    linhas.push(`*Total estimado:* ${money(escolaTotal())} (sujeito a confirmação)`);
    return linhas.join("\n");
  }

  /* ------------------------------ NATAL ------------------------------ */
  function renderNatal() {
    const secoesComFoto = NATAL.secoes
      .map((s) => Object.assign({}, s, { itens: s.itens.filter((i) => i.imagem) }))
      .filter((s) => s.itens.length > 0);
    const chips = [...secoesComFoto.map((s) => ({ id: `nat-${s.id}`, titulo: s.titulo }))];
    $("#natal-chips").innerHTML = chips
      .map((c, i) => `<button class="chip ${i === 0 ? "is-active" : ""}" type="button" data-jump="${c.id}">${esc(c.titulo)}</button>`)
      .join("");

    const blocos = secoesComFoto.map((s) => {
      const secao = `Natal 2026 · ${s.titulo}`;
      let conteudo;

      if (s.id === "kits-natal") {
        conteudo = `<div class="pgrid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">${s.itens
          .map((i) => {
            register(i, secao, "natal");
            return `
            <article class="kit">
              <div class="kit__top"><h3 class="kit__name">${esc(i.nome)}</h3><span class="kit__price">${money(i.preco)}</span></div>
              <p class="kit__desc">${esc(i.descricao)}</p>
              <div class="kit__actions">
                <button class="btn btn--natal btn--sm" type="button" data-add="${i.id}">${icon("plus")} Meu pedido</button>
                <button class="btn btn--ghost btn--sm" type="button" data-pedir="${i.id}">Pedir</button>
              </div>
            </article>`;
          })
          .join("")}</div>`;
      } else if (s.id === "chocotones") {
        conteudo = `<div class="pgrid">${s.itens
          .map((i) => {
            register(i, secao, "natal");
            return productCard(i, secao);
          })
          .join("")}</div>`;
      } else {
        conteudo = `<div class="pgrid">${s.itens
          .map((i) => {
            register(i, secao, "natal");
            return productCard(i, secao);
          })
          .join("")}</div>`;
      }

      return blockHtml(`nat-${s.id}`, s.titulo, s.nota, conteudo);
    });

    $("#natal-lista").innerHTML = blocos.join("");
  }

  /* ------------------------------ CORPORATIVO ------------------------------ */
  const corpState = { qty: {}, tag: true, empresa: "", responsavel: "", cnpj: "", data: "", endereco: "", obs: "" };

  function corpTier(q) {
    if (q >= 101) return 3;
    if (q >= 51) return 2;
    if (q >= 26) return 1;
    return 0;
  }

  function corpUnit(item, q) {
    return item.precos[corpTier(q)];
  }

  function corpRows() {
    return CORPORATIVO.itens
      .map((i) => ({ item: i, qtd: corpState.qty[i.id] || 0 }))
      .filter((r) => r.qtd > 0);
  }

  function corpTotal() {
    let total = 0;
    let unidades = 0;
    corpRows().forEach((r) => {
      total += corpUnit(r.item, r.qtd) * r.qtd;
      unidades += r.qtd;
    });
    if (corpState.tag && unidades) total += unidades * CORPORATIVO.tag;
    return { total, unidades };
  }

  function renderCorporativo() {
    const head = `
      <tr>
        <th scope="col">Produto</th>
        ${CORPORATIVO.faixas.map((f) => `<th scope="col" class="num">${esc(f.label)}</th>`).join("")}
        <th scope="col" class="num">Quantidade</th>
      </tr>`;

    const body = CORPORATIVO.itens
      .map(
        (i) => `
      <div class="corp-row" data-corp-row="${i.id}">
        <div>
          <p class="corp-row__name">${esc(i.nome)}</p>
          <p class="corp-row__price" data-corp-price="${i.id}">${money(i.precos[0])} /un</p>
        </div>
        <div class="corp-row__side">
          <div class="qty">
            <button class="qty__btn" type="button" data-corp-qty="-1" data-id="${i.id}" aria-label="Diminuir ${esc(i.nome)}">${icon("minus")}</button>
            <span class="qty__val" data-corp-qtd="${i.id}">0</span>
            <button class="qty__btn" type="button" data-corp-qty="1" data-id="${i.id}" aria-label="Aumentar ${esc(i.nome)}">${icon("plus")}</button>
          </div>
          <span class="corp-row__total" data-corp-line="${i.id}">${money(0)}</span>
        </div>
      </div>`
      )
      .join("");

    $("#corp-conteudo").innerHTML = `
      <div class="calc" id="corp-calculadora">
        <div class="calc__head">
          <h2 class="calc__title">Calculadora corporativa</h2>
          <p class="calc__sub">Escolha os produtos e as quantidades. O preço cai automaticamente conforme a faixa de cada produto. A tag personalizada custa ${money(
            CORPORATIVO.tag
          )} por unidade.</p>
        </div>
        <div class="calc__grid">
          <div class="calc__form">
            <div class="calc__block">
              <span class="calc__label">Produtos e quantidades</span>
              <div>${body}</div>
            </div>
            <div class="calc__block">
              <label class="radio" style="margin:0">
                <input type="checkbox" id="corp-tag" ${corpState.tag ? "checked" : ""}> Tag personalizada da empresa (+ ${money(CORPORATIVO.tag)} /un)
              </label>
              <div class="fields">
                <div class="field">
                  <label for="corp-empresa">Empresa</label>
                  <input id="corp-empresa" type="text" value="${esc(corpState.empresa)}" placeholder="Nome da empresa">
                </div>
                <div class="field">
                  <label for="corp-resp">Responsável</label>
                  <input id="corp-resp" type="text" value="${esc(corpState.responsavel)}" placeholder="Nome do contato">
                </div>
                <div class="field">
                  <label for="corp-cnpj">CNPJ (opcional)</label>
                  <input id="corp-cnpj" type="text" value="${esc(corpState.cnpj)}" placeholder="00.000.000/0000-00">
                </div>
                <div class="field">
                  <label for="corp-data">Data de entrega</label>
                  <input id="corp-data" type="date" value="${esc(corpState.data)}">
                </div>
                <div class="field field--full">
                  <label for="corp-end">Endereço de entrega</label>
                  <input id="corp-end" type="text" value="${esc(corpState.endereco)}" placeholder="Rua, número, bairro, cidade">
                </div>
                <div class="field field--full">
                  <label for="corp-obs">Observações</label>
                  <textarea id="corp-obs" rows="2" placeholder="Logo, cores da tag, prazo…">${esc(corpState.obs)}</textarea>
                </div>
              </div>
            </div>
          </div>
          <aside class="summary">
            <h3 class="summary__title">Resumo do orçamento</h3>
            <div class="summary__rows" id="corp-resumo"><p class="summary__empty">Adicione produtos para ver o total.</p></div>
            <div class="summary__total"><span>Total estimado</span><strong id="corp-total">${money(0)}</strong></div>
            <p class="summary__hint">Sujeito a confirmação. Valores por unidade conforme a faixa de cada produto.</p>
            <div class="summary__actions">
              <button class="btn btn--primary btn--block" type="button" data-corp-add>${icon("plus")} Adicionar orçamento à sacola</button>
            </div>
          </aside>
        </div>
      </div>
      <section class="block" id="corp-tabela" style="border:0">
        <div class="block__head"><h2 class="h3">Tabela de preços por faixa</h2>
        <p class="block__note">Preço unitário. As faixas de desconto valem por produto.</p></div>
        <div class="table-wrap">
          <table class="ptable">
            <thead>${head.replace('<th scope="col" class="num">Quantidade</th>', "")}</thead>
            <tbody>
              ${CORPORATIVO.itens
                .map(
                  (i) => `
                <tr><td>${esc(i.nome)}</td>${i.precos.map((p, idx) => `<td class="num${idx >= 1 ? "" : ""}">${money(p)}</td>`).join("")}</tr>`
                )
                .join("")}
            </tbody>
            <tfoot>
              <tr><td colspan="5">Tag personalizada da empresa: + ${money(CORPORATIVO.tag)} por unidade. Mini Naked: recheios de doce de leite, brigadeiro ao leite, brigadeiro branco ou de ninho. O coração quentinho tem valor a confirmar.</td></tr>
            </tfoot>
          </table>
        </div>
      </section>`;

    syncCorp();
  }

  function syncCorp() {
    CORPORATIVO.itens.forEach((i) => {
      const q = corpState.qty[i.id] || 0;
      const el = $(`[data-corp-qtd="${i.id}"]`);
      if (el) el.textContent = q;
      const unit = corpUnit(i, q);
      const priceEl = $(`[data-corp-price="${i.id}"]`);
      if (priceEl) priceEl.textContent = `${money(unit)} /un${q >= 26 ? " · faixa de desconto" : ""}`;
      const lineEl = $(`[data-corp-line="${i.id}"]`);
      if (lineEl) lineEl.textContent = money(unit * q);
    });

    const { total, unidades } = corpTotal();
    const resumo = $("#corp-resumo");
    if (resumo) {
      const rows = corpRows();
      resumo.innerHTML = rows.length
        ? rows
            .map((r) => {
              const unit = corpUnit(r.item, r.qtd);
              return `<div class="summary__row"><span>${r.qtd}x ${esc(r.item.nome)} <small style="color:var(--ink-faint)">(${money(
                unit
              )}/un)</small></span><span>${money(unit * r.qtd)}</span></div>`;
            })
            .join("") +
          (corpState.tag && unidades
            ? `<div class="summary__row summary__row--add"><span>Tag personalizada (${unidades} un)</span><span>${money(
                unidades * CORPORATIVO.tag
              )}</span></div>`
            : "")
        : `<p class="summary__empty">Adicione produtos para ver o total.</p>`;
    }
    const totalEl = $("#corp-total");
    if (totalEl) totalEl.textContent = money(total);
  }

  function corpMsg() {
    const rows = corpRows();
    const linhas = ["Olá, Delícias da Lili! Quero um orçamento de Natal corporativo 🎄", ""];
    rows.forEach((r) => {
      linhas.push(`• ${r.qtd}x ${r.item.nome} – ${money(corpUnit(r.item, r.qtd) * r.qtd)}`);
    });
    if (!rows.length) linhas.push("• (nenhum produto selecionado)");
    const { total, unidades } = corpTotal();
    if (corpState.tag) linhas.push(`*Tag personalizada:* sim, ${unidades} unidades`);
    linhas.push(`*Total estimado:* ${money(total)} (sujeito a confirmação)`);
    if (corpState.empresa) linhas.push(`*Empresa:* ${corpState.empresa}`);
    if (corpState.responsavel) linhas.push(`*Responsável:* ${corpState.responsavel}`);
    if (corpState.cnpj) linhas.push(`*CNPJ:* ${corpState.cnpj}`);
    if (corpState.data) linhas.push(`*Data de entrega:* ${formatDate(corpState.data)}`);
    if (corpState.endereco) linhas.push(`*Endereço:* ${corpState.endereco}`);
    if (corpState.obs) linhas.push(`*Observações:* ${corpState.obs}`);
    return linhas.join("\n");
  }

  /* ------------------------------ Rotas ------------------------------ */
  const TABS = {
    inicio: {
      view: "inicio",
      title: "Delícias da Lili — Confeitaria e cafeteria artesanal em Juiz de Fora",
      desc: "Bolos personalizados, doces, presentes e cafeteria artesanal no Centro de Juiz de Fora. Monte sua encomenda e envie pelo WhatsApp.",
    },
    cafeteria: {
      view: "cafeteria",
      title: "Cafeteria — Delícias da Lili",
      desc: "Cafés, cappuccinos, frapês, chás, bolos, pães e tortinhas. Cardápio da loja em Juiz de Fora.",
    },
    encomendas: {
      view: "encomendas",
      title: "Encomendas de bolos e doces — Delícias da Lili",
      desc: "Monte seu bolo de 1 a 4 andares, brigadeiros, lembrancinhas, sobremesas e kits de presente.",
    },
    escolas: {
      view: "escolas",
      title: "Bolos para escolas — Delícias da Lili",
      desc: "Fatias e bolos embalados individualmente, com adesivo personalizado. Pedido mínimo de 10 unidades.",
    },
    natal: {
      view: "natal",
      title: "Natal 2026 — Delícias da Lili",
      desc: "Chocotones artesanais, guirlandas, bolo Noel, kits de presente e linha zero açúcar.",
    },
    corporativo: {
      view: "corporativo",
      title: "Natal Corporativo 2026 — Delícias da Lili",
      desc: "Brindes artesanais para empresas, com tag personalizada e desconto progressivo por quantidade.",
    },
    contato: {
      view: "contato",
      title: "Contato — Delícias da Lili",
      desc: "Rua Santa Rita, 557 – Centro, Juiz de Fora. WhatsApp (32) 98875-2490 e Instagram @deliciasdalilijf.",
    },
  };

  function setTab(tab, opts) {
    const t = TABS[tab] ? tab : "inicio";
    $$("[data-view]").forEach((v) => {
      v.hidden = v.dataset.view !== TABS[t].view;
    });
    $$(".nav__link, .mobile-menu__nav a").forEach((a) => {
      const active = a.dataset.tab === t;
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    document.title = TABS[t].title;
    const meta = $('meta[name="description"]');
    if (meta) meta.setAttribute("content", TABS[t].desc);
    const ogTitle = $('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", TABS[t].title);
    const ogDesc = $('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", TABS[t].desc);

    if (!opts || opts.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    closeMenu();
  }

  function route() {
    const hash = (location.hash || "#inicio").replace("#", "");
    setTab(hash);
  }

  /* ------------------------------ Altura do cabeçalho ------------------------------ */
  function syncHeaderHeight() {
    const h = $(".header").offsetHeight;
    document.documentElement.style.setProperty("--header-offset", h + "px");
  }

  /* ------------------------------ Menu mobile ------------------------------ */
  function openMenu() {
    $("#mobile-menu").hidden = false;
    syncHeaderHeight();
    $("[data-menu-toggle]").setAttribute("aria-expanded", "true");
    $("[data-menu-toggle]").setAttribute("aria-label", "Fechar menu");
  }
  function closeMenu() {
    $("#mobile-menu").hidden = true;
    syncHeaderHeight();
    const btn = $("[data-menu-toggle]");
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Abrir menu");
    }
  }

  /* ------------------------------ Eventos ------------------------------ */
  function bind() {
    document.addEventListener("click", (e) => {
      const t = e.target;

      const tabLink = t.closest("[data-tab]");
      if (tabLink) {
        e.preventDefault();
        const tab = tabLink.dataset.tab;
        if (location.hash !== "#" + tab) history.pushState(null, "", "#" + tab);
        setTab(tab);
        return;
      }

      const wa = t.closest("[data-wa-general]");
      if (wa) {
        e.preventDefault();
        const assunto = wa.dataset.label ? ` sobre ${wa.dataset.label}` : "";
        openWA(`Olá, Delícias da Lili! Vi o site e gostaria de falar${assunto}.`);
        return;
      }

      const menuBtn = t.closest("[data-menu-toggle]");
      if (menuBtn) {
        const open = menuBtn.getAttribute("aria-expanded") === "true";
        open ? closeMenu() : openMenu();
        return;
      }

      if (t.closest("[data-cart-open]")) {
        e.preventDefault();
        openCart();
        return;
      }
      if (t.closest("[data-cart-close]")) {
        closeCart();
        return;
      }

      const jump = t.closest("[data-jump]");
      if (jump) {
        const id = jump.dataset.jump;
        if (id === "todos") {
          window.scrollTo({ top: $("#view-cafeteria .toolbar").getBoundingClientRect().top + window.scrollY - 160, behavior: "smooth" });
        } else {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        jump.parentElement.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === jump));
        return;
      }

      /* Produtos: adicionar à sacola. Nenhum botão de produto abre o WhatsApp diretamente. */
      const add = t.closest("[data-add], [data-pedir], [data-consultar]");
      if (add) {
        const id = add.dataset.add || add.dataset.pedir || add.dataset.consultar;
        const entry = ITEMS.get(id);
        if (!entry) return;
        const { item, secao } = entry;
        const card = add.closest("[data-item]");
        const sel = card ? card.querySelector("select[data-var]") : null;
        const variacao = sel && item.variacoes ? item.variacoes[Number(sel.value)] : null;
        const preco = itemPrice(item, variacao);
        const meta = [
          variacao ? variacao.label : item.variacao || "",
          item.consultar ? "Disponibilidade/valor a confirmar" : "",
        ].filter(Boolean).join(" · ");
        cartAdd({
          id: item.id,
          nome: item.nome,
          meta,
          preco,
          secao,
          obs: item.consultar ? "Confirmar disponibilidade e valor final pelo WhatsApp." : "",
        });
        return;
      }

      const addKit = t.closest("[data-add-kit]") || t.closest("[data-pedir-kit]");
      if (addKit) {
        const id = addKit.dataset.addKit || addKit.dataset.pedirKit;
        const entry = ITEMS.get(id);
        if (!entry) return;
        cartAdd({ id: entry.item.id, nome: entry.item.nome, meta: "", preco: entry.item.preco, secao: entry.secao });
        return;
      }

      /* Carrinho: quantidades, remover, observação */
      const qtyBtn = t.closest("[data-cart-qty]");
      if (qtyBtn) {
        const ref = Number(qtyBtn.dataset.ref);
        const item = cart.find((c) => c.ref === ref);
        if (item) {
          item.qtd += Number(qtyBtn.dataset.cartQty);
          if (item.qtd <= 0) cart.splice(cart.indexOf(item), 1);
          renderCart();
        }
        return;
      }
      const del = t.closest("[data-cart-del]");
      if (del) {
        const ref = Number(del.dataset.cartDel);
        const idx = cart.findIndex((c) => c.ref === ref);
        if (idx >= 0) {
          cart.splice(idx, 1);
          renderCart();
        }
        return;
      }
      const obsToggle = t.closest("[data-obs-toggle]");
      if (obsToggle) {
        const ref = Number(obsToggle.dataset.obsToggle);
        const ta = $(`[data-obs-input="${ref}"]`);
        if (ta) {
          ta.hidden = !ta.hidden;
          if (!ta.hidden) ta.focus();
        }
        return;
      }

      /* Montador de bolo */
      const tipo = t.closest("[data-tipo]");
      if (tipo) {
        builderState.tipo = tipo.dataset.tipo;
        builderState.step = 1;
        renderBuilder();
        return;
      }
      const stepBtn = t.closest(".builder [data-step]");
      if (stepBtn) {
        const step = Number(stepBtn.dataset.step);
        if (step > builderState.step) {
          const s = boloState();
          if (!s.tamanho) {
            toast("Escolha o tamanho do bolo para continuar.");
            return;
          }
          if (builderState.step >= 2 && !s.massa) {
            toast("Escolha a massa do bolo.");
            return;
          }
          if (builderState.step >= 3 && s.recheios.length !== 2) {
            toast("Escolha 2 recheios.");
            return;
          }
          if (builderState.step >= 4 && !s.cobertura) {
            toast("Escolha a cobertura.");
            return;
          }
        }
        builderState.step = step;
        syncBuilder();
        return;
      }
      if (t.closest("[data-bolo-add]")) {
        const s = boloState();
        const b = bolo();
        if (!tamanhoAtual()) return toast("Escolha o tamanho do bolo.");
        if (!s.massa) return toast("Escolha a massa do bolo.");
        if (s.recheios.length !== 2) return toast("Escolha 2 recheios.");
        if (!s.cobertura) return toast("Escolha a cobertura.");

        const { total } = precoBolo();
        const t2 = tamanhoAtual();
        const meta = [
          `${t2.label} (${t2.detalhe})`,
          `massa ${s.massa}`,
          `recheios ${s.recheios.join(" + ")}`,
          `cobertura ${s.cobertura}`,
        ].join(" · ");
        const observacoes = [];
        if (s.adicionais.length) {
          const nomes = b.adicionais.filter((a) => s.adicionais.includes(a.id)).map((a) => a.nome);
          if (nomes.length) observacoes.push(`Decoração/extras: ${nomes.join(", ")}`);
        }
        if (s.frase) observacoes.push("Frase ou desenho personalizado.");
        if (s.papelaria) observacoes.push("Adicionar papelaria.");
        if (b.convidados && s.convidados) observacoes.push(`Convidados: ${s.convidados}`);
        if (s.data) observacoes.push(`Data desejada: ${formatDate(s.data)}`);
        observacoes.push(`Retirada/entrega: ${s.entrega}${s.entrega === "Entrega" && s.endereco ? " – " + s.endereco : ""}`);
        if (s.nome) observacoes.push(`Nome: ${s.nome}`);
        if (s.obs) observacoes.push(`Observações: ${s.obs}`);

        cartAdd({
          id: "bolo-" + Date.now(),
          nome: b.titulo,
          meta,
          preco: total,
          secao: "Encomendas · Bolos",
          obs: observacoes.join("\n"),
        });
        s.tamanho = null;
        s.massa = null;
        s.recheios = [];
        s.cobertura = null;
        s.adicionais = [];
        s.frase = false;
        s.papelaria = false;
        builderState.step = 1;
        renderBuilder();
        return;
      }

      /* Escolas */
      const escProd = t.closest("[data-esc-produto]");
      if (escProd) {
        escState.produto = escProd.dataset.escProduto;
        escState.massa = Object.keys(escolaProduto().precos)[0];
        escState.recheios = [];
        drawEscolaForm();
        return;
      }
      const escQty = t.closest("[data-esc-qty]");
      if (escQty) {
        const next = escState.qty + Number(escQty.dataset.escQty);
        if (next < ESCOLAS.minimo) {
          toast(`O pedido mínimo é de ${ESCOLAS.minimo} unidades.`);
          return;
        }
        escState.qty = next;
        const val = $("#esc-form .qty__val");
        if (val) val.textContent = next;
        syncEscola();
        return;
      }
      if (t.closest("[data-esc-add]")) {
        if (escState.qty < ESCOLAS.minimo) return toast(`O pedido mínimo é de ${ESCOLAS.minimo} unidades.`);
        if (!escState.recheios.length) return toast("Escolha 1 ou 2 recheios.");
        const p = escolaProduto();
        const observacoes = [];
        if (escState.adesivo && escState.texto) observacoes.push(`Texto do adesivo: ${escState.texto}`);
        if (escState.escola) observacoes.push(`Escola: ${escState.escola}`);
        if (escState.data) observacoes.push(`Data da festa: ${formatDate(escState.data)}`);
        if (escState.nome) observacoes.push(`Responsável: ${escState.nome}`);
        cartAdd({
          id: "escola-" + Date.now(),
          nome: p.nome,
          meta: `${escState.qty} un · massa ${escState.massa} · ${p.recheioLabel}: ${escState.recheios.join(" + ")}${escState.adesivo ? " · com adesivo personalizado" : ""}`,
          preco: escolaTotal(),
          secao: "Escolas",
          obs: observacoes.join("\n"),
        });
        return;
      }

      /* Corporativo */
      const corpQty = t.closest("[data-corp-qty]");
      if (corpQty) {
        const id = corpQty.dataset.id;
        const next = (corpState.qty[id] || 0) + Number(corpQty.dataset.corpQty);
        corpState.qty[id] = Math.max(0, next);
        syncCorp();
        return;
      }
      if (t.closest("[data-corp-add]")) {
        const rows = corpRows();
        if (!rows.length) return toast("Escolha pelo menos um produto.");
        const detalhes = [];
        if (corpState.empresa) detalhes.push(`Empresa: ${corpState.empresa}`);
        if (corpState.responsavel) detalhes.push(`Responsável: ${corpState.responsavel}`);
        if (corpState.cnpj) detalhes.push(`CNPJ: ${corpState.cnpj}`);
        if (corpState.data) detalhes.push(`Data de entrega: ${formatDate(corpState.data)}`);
        if (corpState.endereco) detalhes.push(`Endereço: ${corpState.endereco}`);
        if (corpState.obs) detalhes.push(`Observações: ${corpState.obs}`);
        if (corpState.tag) detalhes.push("Incluir tag personalizada da empresa.");
        const nota = detalhes.join("\n");
        const stamp = Date.now();
        rows.forEach((r, index) => {
          const unit = corpUnit(r.item, r.qtd);
          const precoUnitario = unit + (corpState.tag ? CORPORATIVO.tag : 0);
          cartAdd({
            id: `corp-${r.item.id}-${stamp}`,
            nome: r.item.nome,
            meta: `${money(unit)} por unidade${corpState.tag ? " + tag personalizada" : ""}`,
            preco: precoUnitario,
            secao: "Natal Corporativo",
            qtd: r.qtd,
            obs: index === 0 ? nota : "",
            silent: true,
          });
        });
        const unidades = rows.reduce((sum, r) => sum + r.qtd, 0);
        corpState.qty = {};
        syncCorp();
        toast(`${unidades} unidade(s) adicionada(s) à sacola`);
        return;
      }
    });

    /* Inputs */
    document.addEventListener("input", (e) => {
      const t = e.target;

      if (t.id === "cafe-busca") {
        cafeState.busca = t.value;
        drawCafeteria();
        return;
      }

      if (t.name === "tamanho") {
        // Os valores dos adicionais mudam conforme o tamanho: redesenha o passo
        boloState().tamanho = t.value;
        renderBuilder();
        return;
      }
      if (t.closest("#builder") && t.name === "massa") {
        boloState().massa = t.value;
        syncBuilder();
        return;
      }
      if (t.closest("#builder") && t.name === "cobertura") {
        boloState().cobertura = t.value;
        syncBuilder();
        return;
      }

      if (t.id === "esc-adesivo") {
        escState.adesivo = t.checked;
        drawEscolaForm();
        return;
      }
      if (t.id === "esc-texto") { escState.texto = t.value; return; }
      if (t.id === "esc-escola") { escState.escola = t.value; syncEscola(); return; }
      if (t.id === "esc-data") { escState.data = t.value; syncEscola(); return; }
      if (t.id === "esc-nome") { escState.nome = t.value; return; }

      if (t.id === "cart-nome") return;
      if (t.id === "cart-endereco") return;

      if (t.id === "cart-obs") return;

      if (t.id === "corp-empresa") { corpState.empresa = t.value; return; }
      if (t.id === "corp-resp") { corpState.responsavel = t.value; return; }
      if (t.id === "corp-cnpj") { corpState.cnpj = t.value; return; }
      if (t.id === "corp-data") { corpState.data = t.value; return; }
      if (t.id === "corp-end") { corpState.endereco = t.value; return; }
      if (t.id === "corp-obs") { corpState.obs = t.value; return; }
    });

    document.addEventListener("change", (e) => {
      const t = e.target;

      if (t.closest("#builder") && t.name === "recheio") {
        const s = boloState();
        if (t.checked) {
          if (s.recheios.length >= 2) {
            t.checked = false;
            toast("Você já escolheu 2 recheios.");
          } else {
            s.recheios.push(t.value);
          }
        } else {
          s.recheios = s.recheios.filter((r) => r !== t.value);
        }
        syncBuilder();
        return;
      }

      if (t.closest("#builder") && t.name === "adicional") {
        const s = boloState();
        s.adicionais = t.checked ? [...s.adicionais, t.value] : s.adicionais.filter((a) => a !== t.value);
        syncBuilder();
        return;
      }
      if (t.closest("#builder") && t.name === "extra") {
        boloState()[t.value] = t.checked;
        syncBuilder();
        return;
      }
      if (t.matches("[data-bolo-entrega]")) {
        boloState().entrega = t.value;
        const f = $("[data-bolo-endereco-field]");
        if (f) f.hidden = t.value !== "Entrega";
        return;
      }
      if (t.matches("[data-bolo-field]")) {
        boloState()[t.dataset.boloField] = t.value;
        if (t.dataset.boloField === "data") syncBuilder();
        return;
      }

      if (t.closest("#builder") && t.dataset.boloField) return;

      if (t.name === "esc-massa") {
        escState.massa = t.value;
        syncEscola();
        return;
      }
      if (t.closest("#esc-form") && t.name === "esc-recheio") {
        if (t.checked) {
          if (escState.recheios.length >= 2) {
            t.checked = false;
            toast("Escolha no máximo 2 opções.");
          } else {
            escState.recheios.push(t.value);
          }
        } else {
          escState.recheios = escState.recheios.filter((r) => r !== t.value);
        }
        syncEscola();
        return;
      }

      if (t.id === "corp-tag") {
        corpState.tag = t.checked;
        syncCorp();
        return;
      }

      if (t.matches('input[name="entrega"]')) {
        const f = $("#cart-endereco-field");
        if (f) f.hidden = t.value !== "Entrega";
        return;
      }

      if (t.matches("[data-var]")) {
        const card = t.closest("[data-item]");
        const entry = ITEMS.get(t.dataset.var);
        if (entry && card) {
          const variacao = entry.item.variacoes[Number(t.value)];
          const priceEl = card.querySelector("[data-price]");
          if (priceEl && !entry.item.consultar) {
            priceEl.textContent = (card.dataset.prefixo || "") + money(variacao.preco);
          }
        }
      }

      if (t.matches("[data-obs-input]")) {
        const ref = Number(t.dataset.obsInput);
        const item = cart.find((c) => c.ref === ref);
        if (item) item.obs = t.value;
      }
    });

    /* Envio do carrinho */
    $("[data-cart-send]").addEventListener("click", () => {
      if (!cart.length) return;
      openWA(buildCartMessage());
    });

    window.addEventListener("hashchange", route);
    window.addEventListener("popstate", route);
    window.addEventListener("resize", syncHeaderHeight);
    syncHeaderHeight();

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCart();
        closeMenu();
      }
    });

    /* Reveal ao rolar */
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("is-in");
              io.unobserve(en.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px" }
      );
      $$(".section > .wrap, .block, .pcard, .navcard, .step, .feature, .contact-strip__item").forEach((el) => {
        el.classList.add("reveal");
        io.observe(el);
      });
    }
  }

  /* ------------------------------ Início ------------------------------ */
  function init() {
    $("#ano").textContent = new Date().getFullYear();
    renderInicio();
    renderCafeteria();
    renderEncomendas();
    renderEscolas();
    renderNatal();
    renderCorporativo();
    renderCart();
    bind();
    route();
    syncHeaderHeight();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
