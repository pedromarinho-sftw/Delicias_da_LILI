/* =====================================================================
   DELÍCIAS DA LILI — DADOS DO CARDÁPIO
   ---------------------------------------------------------------------
   Este é o único arquivo que você precisa editar para mudar produtos,
   descrições, preços, imagens e o número de WhatsApp.
   Preços em reais (número com ponto decimal: 8.9 = R$ 8,90).
   "imagem" vazio = placeholder elegante com o selo da marca.
   ===================================================================== */

const CONFIG = {
  nome: "Delícias da Lili",
  whatsapp: "5532988752490", // (32) 98875-2490 — só números, com 55
  telefoneFixo: "(32) 3236-2490",
  endereco: "Rua Santa Rita, 557 – Centro",
  cidade: "Juiz de Fora – MG",
  instagram: "@deliciasdalilijf",
  instagramUrl: "https://www.instagram.com/deliciasdalilijf",
  mapaUrl:
    "https://www.google.com/maps/search/?api=1&query=Rua+Santa+Rita+557+Centro+Juiz+de+Fora+MG",
  logo: "assets/img/logo.jpg",
  avisoGeral: "Valores sujeitos a alteração e confirmação no WhatsApp.",
  avisoEncomenda: "Encomendas com antecedência. Consulte disponibilidade e sabores.",
};

/* Atalhos para montar os itens com pouco texto ------------------------- */
function it(id, nome, preco, descricao, extra) {
  return Object.assign(
    { id, nome, preco, descricao: descricao || "", tags: [], imagem: "" },
    extra || {}
  );
}
function vs(id, nome, descricao, variacoes, extra) {
  return Object.assign(
    {
      id,
      nome,
      descricao: descricao || "",
      variacoes: variacoes.map(function (v) {
        return { label: v[0], preco: v[1] };
      }),
      tags: [],
      imagem: "",
    },
    extra || {}
  );
}
function cons(id, nome, descricao, extra) {
  return it(id, nome, null, descricao, Object.assign({ consultar: true }, extra || {}));
}

/* ============================ CAFETERIA ============================ */
const CAFETERIA = {
  aviso: "Atendimento na loja. Para dúvidas e encomendas, fale com a gente no WhatsApp.",
  secoes: [
    {
      id: "cafe",
      titulo: "Café",
      itens: [
        it("cf-espresso", "Espresso", 8.9, "", { variacao: "60 ml" }),
        it("cf-carioca", "Espresso Carioca", 8.9, "", { variacao: "120 ml" }),
        it("cf-duplo", "Espresso duplo", 14, "", { variacao: "120 ml" }),
        vs("cf-v60", "Hario V60", "Café filtrado, coado na hora.", [
          ["Individual · 120 ml", 15.9],
          ["Compartilhado · 240 ml", 24],
        ]),
      ],
    },
    {
      id: "geladas-cafe",
      titulo: "Bebidas geladas com café",
      itens: [
        it("cf-tonica", "Espresso tônica", 16),
        it("cf-frappe", "Frappuccino", 25),
      ],
    },
    {
      id: "chas-quentes",
      titulo: "Chás quentes",
      itens: [
        it("cf-cha-morango", "Chá de morango e manga", 15),
        it("cf-cha-silvestres", "Chá de frutas silvestres", 15),
        it("cf-cha-framboesa", "Chá de limão e framboesa", 15),
      ],
    },
    {
      id: "chas-gelados",
      titulo: "Chás gelados",
      itens: [
        it("cf-cg-morango", "Chá gelado de morango e manga", 17),
        it("cf-cg-silvestres", "Chá gelado de frutas silvestres", 17),
        it("cf-cg-framboesa", "Chá gelado de limão e framboesa", 17),
        it("cf-cg-mate-limao", "Mate limão da Casa", 17),
        it("cf-cg-mate-pessego", "Mate pêssego da Casa", 17),
        it("cf-cg-mate-zero", "Mate Zero", 17),
      ],
    },
    {
      id: "quentes",
      titulo: "Bebidas quentes",
      itens: [
        it("cf-vovmaria", "Café com Leite da Vó Maria", 16, "200 ml · café e leite com espuminha.", { variacao: "200 ml" }),
        it("cf-capp-italiano", "Cappuccino Italiano", 17.5, "120 ml · espresso, canela e leite vaporizado.", { variacao: "120 ml" }),
        it("cf-capp-lili", "Cappuccino da Lili", 17.5, "120 ml · leite vaporizado com mistura em pó de cappuccino.", { variacao: "120 ml" }),
        it("cf-capp-zero", "Cappuccino da Lili Zero Açúcar", 20, "", { variacao: "120 ml", tags: ["zero açúcar"] }),
        it("cf-flor", "Flor de Cappuccino", 19.9, "200 ml · leite vaporizado e casquinha de chocolate meio amargo com pó de cappuccino. Você mistura e vê a mágica acontecer!", { variacao: "200 ml" }),
        it("cf-flor-zero", "Flor de Cappuccino Zero Açúcar", 22.9, "", { variacao: "200 ml", tags: ["zero açúcar"] }),
        it("cf-coracao", "Coração Quentinho", 19.9, "200 ml · leite vaporizado e casquinha de chocolate ao leite com chocolate em pó 50%.", { variacao: "200 ml" }),
        it("cf-chocolate", "Chocolate Quente", 19.9, "", { variacao: "200 ml" }),
        it("cf-mocha", "Mocha", 19.9, "Com chocolate ou caramelo.", { variacao: "200 ml" }),
      ],
    },
    {
      id: "adicionais-cafe",
      titulo: "Adicionais",
      itens: [
        vs("cf-leite", "Leite vaporizado", "150 ml.", [
          ["Tradicional", 5],
          ["Vegetal", 9],
          ["Zero lactose", 7],
        ]),
        it("cf-chantilly", "Adicional de chantilly", 5),
      ],
    },
    {
      id: "sucos",
      titulo: "Sucos & Sodas",
      itens: [
        it("cf-soda-maracuja", "Soda Italiana de maracujá vermelho", 20.9),
        it("cf-soda-pink", "Soda Italiana de Pink Limonade", 20.9),
        it("cf-soda-maca", "Soda de Maçã Verde", 20.9),
        it("cf-soda-tangerina", "Soda de Tangerina", 20.9),
        it("cf-suco-laranja", "Suco de laranja natural", 16),
        cons("cf-suco-lata", "Suco lata", "Consulte os sabores disponíveis.", { preco: 8 }),
      ],
    },
    {
      id: "frapes",
      titulo: "Frapês",
      itens: [
        it("cf-frape-caramelo", "Frapê de Caramelo Salgado", 27),
        it("cf-frape-ovomaltine", "Frapê de Ovomaltine", 27),
        it("cf-frape-ninho", "Frapê de Ninho", 27),
      ],
    },
    {
      id: "bebidas",
      titulo: "Água e refrigerante",
      itens: [
        it("cf-agua", "Água mineral", 5),
        it("cf-agua-gas", "Água com gás", 6),
        it("cf-coca-zero", "Coca-Cola Zero", 8, "", { variacao: "250 ml" }),
        it("cf-coca", "Coca-Cola", 8, "", { variacao: "250 ml" }),
        it("cf-guarana", "Guaraná Antártica", 8, "", { variacao: "350 ml" }),
        it("cf-guarana-zero", "Guaraná Antártica Zero", 8, "", { variacao: "350 ml" }),
      ],
    },
    {
      id: "bolos",
      titulo: "Bolos",
      itens: [
        it("cf-bolo-cenoura", "Cenoura com brownie e cobertura de brigadeiro", 20, "Fatia."),
        it("cf-bolo-laranja", "Bolo de laranja", 10, "Fatia."),
        it("cf-vulcao-cenoura", "Mini vulcão de cenoura com cobertura de chocolate", 16.9),
        it("cf-vulcao-chocolate", "Mini vulcão de chocolate com cobertura de chocolate ou ninho", 16.9),
        cons("cf-fatia-recheada", "Fatia de bolo recheado", "A partir de R$ 22,00. Consulte os sabores disponíveis.", { preco: 22 }),
        it("cf-sorvete", "Adicional de sorvete de baunilha", 9),
      ],
    },
    {
      id: "pote",
      titulo: "Bolo no pote",
      itens: [
        it("cf-pote-kinder", "Bolo no pote de Kinder", 18),
        it("cf-pote-morango", "Bolo no pote de Morango", 18),
        it("cf-pote-ninho", "Bolo no pote de Ninho com Nutella", 18),
        it("cf-pote-limao", "Bolo no pote de Limão com frutas vermelhas", 18),
        it("cf-pote-abacaxi", "Bolo no pote de Abacaxi", 16),
        it("cf-pote-mesclado", "Bolo no pote Mesclado", 16),
        it("cf-pote-red", "Bolo no pote Red Velvet", 16),
        it("cf-pote-maracuja", "Bolo no pote de Maracujá com Oreo", 18),
      ],
    },
    {
      id: "tortas",
      titulo: "Tortas",
      nota: "Consulte a disponibilidade do dia.",
      itens: [
        it("cf-torta-ferrero", "Torta Ferrero Rocher", 25, "", { tags: ["consultar disponibilidade"], imagem: "assets/img/Torta Ferrero Rocher.jpeg" }),
        it("cf-torta-ninho", "Torta Ninho com Nutella", 25, "", { tags: ["consultar disponibilidade"] }),
        it("cf-torta-limao", "Torta de Limão", 18, "", { tags: ["consultar disponibilidade"] }),
        it("cf-torta-banoffee", "Torta Banoffee", 18, "", { tags: ["consultar disponibilidade"] }),
      ],
    },
    {
      id: "doces",
      titulo: "Doces",
      itens: [
        it("cf-pudim", "Pudim", 14, "", { imagem: "assets/img/Pudim.jpeg" }),
        cons("cf-brigadeiro", "Brigadeiro", "Consulte os sabores disponíveis.", { preco: 6.5 }),
        it("cf-trufa", "Trufa", 6.5, "Limão, maracujá, prestígio, ao leite, amarga ou branca."),
        it("cf-alfajor", "Alfajor", 10),
        cons("cf-cookie", "Cookie", "Tradicional com recheio de Nutella, Red Velvet com recheio de Ninho ou Chocolate com recheio de Ninho. Consulte os sabores disponíveis.", { preco: 7 }),
      ],
    },
    {
      id: "zero",
      titulo: "Zero açúcar",
      itens: [
        it("cf-br-zero", "Fatia de brownie zero açúcar", 19.9, "", { tags: ["zero açúcar"] }),
        it("cf-br-ganache-zero", "Fatia de brownie com ganache zero açúcar", 26.9, "", { tags: ["zero açúcar"] }),
        it("cf-trufa-zero", "Trufa zero açúcar", 9.5, "Branca, ao leite ou amarga.", { tags: ["zero açúcar"] }),
        it("cf-banana-zero", "Fatia de bolo de banana zero açúcar", 13, "", { tags: ["zero açúcar"] }),
        it("cf-banana-ganache-zero", "Fatia de bolo de banana com ganache zero açúcar", 20, "", { tags: ["zero açúcar"] }),
      ],
    },
    {
      id: "tortinhas",
      titulo: "Tortinhas",
      itens: [
        it("cf-tortinha-frango", "Tortinha de frango com catupiry", 19.9),
        it("cf-quiche", "Quiche de queijo", 12),
      ],
    },
    {
      id: "croissant",
      titulo: "Croissant",
      itens: [
        it("cf-croi-geleia", "Croissant com geleia ou manteiga", 21),
        it("cf-croi-presunto", "Croissant de presunto e muçarela", 28),
        it("cf-croi-parma", "Croissant de parma com brie", 35),
        it("cf-croi-brie", "Croissant de queijo brie, nozes e geleia de damasco ou frutas vermelhas", 32),
        it("cf-croi-doce", "Croissant de doce de leite ou brigadeiro ao leite", 24),
      ],
    },
    {
      id: "paes",
      titulo: "Pães",
      itens: [
        it("cf-ciabata", "Ciabata caprese", 29, "Pão ciabata com mussarela de búfala, tomate cereja e molho pesto."),
        it("cf-pao-queijo", "Pão de queijo", 9.9),
        it("cf-pao-queijo-catupiry", "Pão de queijo com catupiry", 14.9),
        it("cf-pao-queijo-presunto", "Pão de queijo com presunto e muçarela", 15.9),
        it("cf-pao-queijo-minas", "Pão de queijo com queijo minas padrão", 14.9),
        it("cf-torrada", "Torradas de rosca doce Vó Maria com geleia de frutas vermelhas", 14, "4 unidades."),
        it("cf-pao-salgado", "Pão salgado da Lili", 15, "Recheado com muçarela, calabresa e cebola roxa."),
        it("cf-misto", "Misto quente no pão ciabatta", 21),
        it("cf-catupiry", "Adicional de catupiry", 8),
      ],
    },
  ],
};

/* ============================ ENCOMENDAS ============================ */

const TAMANHOS_12 = [
  { id: "t8", label: "8 fatias", detalhe: "12 cm", preco: 110 },
  { id: "t15", label: "15 fatias", detalhe: "16 cm", preco: 180 },
  { id: "t22", label: "22 fatias", detalhe: "19 cm", preco: 240 },
  { id: "t35", label: "35 fatias", detalhe: "24 cm", preco: 315 },
  { id: "t50", label: "50 fatias", detalhe: "29 cm", preco: 385 },
  { id: "t30-2", label: "30 fatias", detalhe: "12 + 19 cm · 2 andares", preco: 375 },
  { id: "t50-2", label: "50 fatias", detalhe: "16 + 24 cm · 2 andares", preco: 495 },
  { id: "t70-2", label: "70 fatias", detalhe: "19 + 29 cm · 2 andares", preco: 625 },
];

const RECHEIOS_CASA = [
  "Crème brûlée",
  "Coco",
  "Coco queimado",
  "Brigadeiro ao leite",
  "Brigadeiro amargo",
  "Brigadeiro branco",
  "Limão siciliano",
  "Ninho",
];

const RECHEIOS_CASA_NAKED = [
  "Crème brûlée",
  "Coco",
  "Coco queimado",
  "Churros",
  "Doce de leite",
  "Brigadeiro ao leite",
  "Brigadeiro amargo",
  "Brigadeiro branco",
  "Limão siciliano",
  "Ninho",
];

const RECHEIOS_ESPECIAIS = [
  "Quatro leites",
  "Nozes",
  "Ninho com Nutella",
  "Abacaxi",
  "Brigadeiro de cream cheese",
  "Pistache",
  "Geleia de frutas vermelhas à parte",
];

const RECHEIOS_ESPECIAIS_NAKED = [
  "Quatro leites",
  "Nozes",
  "Ninho com Nutella",
  "Abacaxi",
  "Brigadeiro de cream cheese",
  "Pistache",
  "Morango",
  "Geleia de frutas adicionada a algum recheio",
];

/* Montador de bolo: três famílias com regras e tabelas próprias ------ */
const BOLOS = {
  A: {
    id: "A",
    aba: "Bolos de 1 e 2 andares",
    titulo: "Bolos de 1 e 2 andares",
    resumo: "Cada andar com 3 camadas de massa e 2 de recheio.",
    tamanhos: TAMANHOS_12,
    massas: { classicas: ["Branca", "Chocolate"], especiais: ["Cenoura", "Red Velvet"] },
    recheiosCasa: RECHEIOS_CASA,
    recheiosEspeciais: RECHEIOS_ESPECIAIS,
    coberturas: [
      "Chantininho",
      "Espatulado (massa um pouco aparente)",
      "Calda de chocolate",
      "Calda de doce de leite",
      "Troncado",
    ],
    adicionais: [
      { id: "massaEspecial", nome: "Massa especial", detalhe: "Cenoura ou red velvet", valores: [15, 30, 35, 40, 60, 40, 60, 80] },
      { id: "recheiosEspeciais", nome: "Recheio especial", detalhe: "Por recheio escolhido", valores: [8, 15, 22, 35, 50, 30, 50, 70] },
      { id: "camadaExtra", nome: "Camada extra de massa e recheio", detalhe: "Além das 3 camadas de massa e 2 de recheio", valores: [35, 55, 75, 95, 115, 110, 150, 190] },
      { id: "decoBrigadeiro", nome: "Decoração com brigadeiro e/ou Kinder", detalhe: "", valores: [24, 54, 66, 90, 114, 96, 114, 180] },
      { id: "decoVintage", nome: "Decoração morangos, flores ou guloseimas", detalhe: "Estilo vintage", valores: [25, 30, 42, 55, 65, 55, 65, 80] },
      { id: "decoFrutas", nome: "Decoração com frutas", detalhe: "", valores: [60, 60, 60, 80, 80, 80, 90, 100] },
      { id: "cores", nome: "Mais de 3 cores, glitter ou metalizado", detalhe: "", valores: [15, 20, 30, 40, 50, 30, 50, 70] },
    ],
    extrasFixos: [
      { id: "frase", nome: "Frase ou desenho", detalhe: "Modelo bentô", preco: 40 },
      { id: "papelaria", nome: "Papelaria", detalhe: "A partir de", preco: 40 },
    ],
    consultar: ["Biscoitos decorados"],
    botao: "Pedir pelo WhatsApp",
  },
  B: {
    id: "B",
    aba: "Naked Cake",
    titulo: "Naked Cake (bolo no acetato)",
    resumo: "Massa e recheio aparentes, montado no acetato.",
    tamanhos: TAMANHOS_12.map(function (t) {
      const precos = { t8: 85, t15: 145, t22: 195, t35: 260, t50: 330, "t30-2": 300, "t50-2": 415, "t70-2": 560 };
      return Object.assign({}, t, { preco: precos[t.id] });
    }),
    massas: { classicas: ["Branca", "Chocolate"], especiais: ["Cenoura", "Red Velvet"] },
    recheiosCasa: RECHEIOS_CASA_NAKED,
    recheiosEspeciais: RECHEIOS_ESPECIAIS_NAKED,
    coberturas: ["Bico preto", "Bico branco", "Bico doce de leite", "Chantibico"],
    adicionais: [
      { id: "massaEspecial", nome: "Massa especial", detalhe: "Cenoura ou red velvet", valores: [15, 30, 35, 40, 60, 40, 60, 80] },
      { id: "recheiosEspeciais", nome: "Recheio especial", detalhe: "Por recheio escolhido", valores: [8, 15, 22, 35, 50, 30, 50, 70] },
      { id: "decoBrigadeiro", nome: "Decoração com brigadeiro e/ou Kinder", detalhe: "", valores: [24, 54, 66, 90, 114, 96, 114, 180] },
      { id: "decoVintage", nome: "Decoração morangos, flores ou guloseimas", detalhe: "Estilo vintage", valores: [25, 30, 42, 55, 65, 55, 65, 80] },
      { id: "decoFrutas", nome: "Decoração com frutas", detalhe: "", valores: [60, 60, 60, 80, 80, 80, 90, 100] },
    ],
    extrasFixos: [
      { id: "frase", nome: "Frase ou desenho", detalhe: "Modelo bentô", preco: 40 },
      { id: "papelaria", nome: "Papelaria", detalhe: "A partir de", preco: 40 },
    ],
    consultar: ["Biscoitos decorados"],
    botao: "Pedir pelo WhatsApp",
  },
  C: {
    id: "C",
    aba: "3 e 4 andares",
    titulo: "Bolos de 3 e 4 andares",
    resumo: "Bolos de festa e casamento. Cada andar com 3 camadas de massa e 2 de recheio.",
    tamanhos: [
      { id: "c80", label: "80 fatias", detalhe: "13, 20 e 30 cm", preco: 850 },
      { id: "c135", label: "135 fatias", detalhe: "17, 25 e 35 cm", preco: 1200 },
      { id: "c200", label: "200 fatias", detalhe: "13, 20, 30 e 40 cm", preco: 1800 },
      { id: "c285", label: "285 fatias", detalhe: "17, 25, 35 e 45 cm", preco: 2565 },
    ],
    massas: { classicas: ["Branca", "Chocolate"], especiais: ["Cenoura", "Red Velvet"] },
    recheiosCasa: RECHEIOS_CASA,
    recheiosEspeciais: RECHEIOS_ESPECIAIS,
    coberturas: ["Chantininho", "Espatulado (massa um pouco aparente)"],
    adicionais: [
      { id: "massaEspecial", nome: "Massa especial", detalhe: "Cenoura ou red velvet", valores: [170, 240, 360, 500] },
      { id: "recheiosEspeciais", nome: "Recheio especial", detalhe: "Por recheio escolhido", valores: [85, 120, 180, 250] },
      { id: "camadaExtra", nome: "Camada extra de massa e recheio", detalhe: "", valores: [255, 360, 540, 750] },
      { id: "flores", nome: "Flores", detalhe: "", valores: [85, 120, 180, 250] },
      { id: "decoVintage", nome: "Morangos, flores ou guloseimas", detalhe: "Estilo vintage", valores: [170, 240, 360, 500] },
      { id: "decoFrutas", nome: "Decoração com frutas", detalhe: "", valores: [125, 180, 270, 375] },
      { id: "cores", nome: "Mais de 3 cores, glitter ou metalizado", detalhe: "", valores: [85, 120, 180, 250] },
    ],
    extrasFixos: [
      { id: "frase", nome: "Frase ou desenho", detalhe: "", preco: 40 },
      { id: "papelaria", nome: "Papelaria", detalhe: "A partir de", preco: 40 },
    ],
    consultar: ["Biscoitos decorados"],
    botao: "Solicitar orçamento",
    convidados: true,
  },
};

/* Brigadeiros e trufas: preço por 25 unidades ------------------------ */
const BRIGADEIROS = [
  { faixa: "R$ 50 · 25 unidades", preco: 50, sabores: ["Paçoca", "Oreo", "Churros", "Limão siciliano", "Ao leite com granulado simples", "Josefina"] },
  { faixa: "R$ 75 · 25 unidades", preco: 75, sabores: ["Coco branco", "Coco queimado", "Ninho", "Romeu e Julieta", "Crème brûlée", "Brigadeiro branco"] },
  { faixa: "R$ 100 · 25 unidades", preco: 100, sabores: ["Nozes", "Ninho com Nutella", "Ao leite com granulado belga", "Amargo com granulado belga", "Pistache"] },
];

const TRUFAS = {
  faixa: "R$ 125 · 25 unidades",
  preco: 125,
  sabores: ["Chocolate ao leite", "Chocolate branco", "Limão", "Chocolate meio amargo", "Maracujá"],
};

const LEMBRANCINHAS = [
  vs("lem-mini", "Mini Naked", "Mini bolo com massa e recheio aparentes, em celofane, fita e flor de papel. Escolha 1 recheio: doce de leite, brigadeiro de ninho, ao leite, branco ou de cream cheese.", [
    ["20 un · massa clássica", 120],
    ["20 un · massa especial", 144],
  ], { tags: ["20 unidades"] }),
  vs("lem-cupcake", "Cupcakes", "10 unidades. Massa clássica (branca, chocolate) ou especial (cenoura, red velvet) e 1 cobertura.", [
    ["Clássica · padrão", 100],
    ["Clássica · personalizado", 120],
    ["Especial · padrão", 120],
    ["Especial · personalizado", 144],
  ], { tags: ["10 unidades"] }),
  vs("lem-alfajor", "Alfajor", "Dois biscoitos macios, doce de leite e cobertura de chocolate.", [
    ["50 un · embalagem celofane", 400],
    ["50 un · embalagem tecido", 540],
  ], { tags: ["50 unidades"] }),
  it("lem-pirulito", "Pirulitos de chocolate", 350, "50 unidades em embalagem celofane.", { tags: ["50 unidades"] }),
];

const SOBREMESAS = [
  vs("sob-ninho-morango", "Travessa de ninho com morango", "Sobremesa na travessa.", [["Pequena · ~600 g", 78], ["Grande · ~1,5 kg", 195]]),
  vs("sob-red", "Travessa Red Velvet", "Sobremesa na travessa.", [["Pequena · ~600 g", 78], ["Grande · ~1,5 kg", 195]]),
  vs("sob-mesclada", "Travessa mesclada (ninho e chocolate)", "Sobremesa na travessa.", [["Pequena · ~600 g", 78], ["Grande · ~1,5 kg", 195]]),
  vs("sob-abacaxi", "Travessa de abacaxi", "Sobremesa na travessa.", [["Pequena · ~600 g", 78], ["Grande · ~1,5 kg", 195]]),
  vs("sob-limao", "Travessa de limão com frutas vermelhas", "Sobremesa na travessa.", [["Pequena · ~600 g", 78], ["Grande · ~1,5 kg", 195]]),
  it("sob-pudim", "Pudim de leite condensado", 85, "Aproximadamente 1 kg."),
];

const PRESENTEAR = [
  it("pre-brig5", "Caixa com 5 brigadeiros ou 5 trufas", 40),
  it("pre-trufa-zero5", "Caixa com 5 trufas zero açúcar", 55, "", { tags: ["zero açúcar"] }),
  it("pre-brig10", "Caixa com 10 brigadeiros ou 10 trufas", 75),
  it("pre-trufa-zero10", "Caixa com 10 trufas zero açúcar", 110, "", { tags: ["zero açúcar"] }),
  it("pre-alfajor", "Alfajor", 10),
  it("pre-barra", "Barra de chocolate com frases", 35),
  it("pre-amanteigado", "Biscoito amanteigado", 17),
  it("pre-parmesao", "Biscoito parmesão", 17),
  cons("pre-caseirinho", "Bolo caseirinho com cobertura", "Consulte os sabores disponíveis.", { preco: 32 }),
  it("pre-caneca", "Caneca em cerâmica", 40),
  it("pre-coracao", "Mini coração de chocolate", 3.5, "Unidade."),
  it("pre-pirulito", "Pirulito de chocolate", 8),
  it("pre-rosca", "Rosca doce", 15),
  it("pre-flor", "Flor de cappuccino", 13.5),
  it("pre-coracao-quentinho", "Coração quentinho", 13.5),
];

const EMBALAGENS = [
  it("pre-emb-caixa", "Caixa de presente com seda, fita e flor", 25),
  it("pre-emb-cesta", "Cesta cromada", 50, "Opcional ao montar o presente."),
];

const KITS_ENCOMENDA = [
  {
    id: "kit-cesta-cafe",
    nome: "Cesta de Café",
    preco: 240,
    itens: "Cesta aramada com bolo marmorizado com cobertura, barra de chocolate “Com Carinho”, alfajor, caixa com 5 trufas, saquinho de biscoito amanteigado, caneca de cerâmica, flor de cappuccino e rosca doce ou saquinho de biscoito parmesão.",
  },
  {
    id: "kit-ternura",
    nome: "Kit Ternura",
    preco: 149.9,
    itens: "Caixa de presente com papel de seda: bolo marmorizado com cobertura, caneca de cerâmica, 2 flores de cappuccino, alfajor, saquinho de biscoito amanteigado e barra de chocolate “Com Carinho”.",
  },
  {
    id: "kit-carinho",
    nome: "Kit Carinho",
    preco: 114.9,
    itens: "Caixa de presente com papel de seda: bolo marmorizado na caixinha com cobertura, 2 flores de cappuccino, alfajor, saquinho de biscoito amanteigado e barra de chocolate “Com Carinho”.",
  },
];

/* ============================== ESCOLAS ============================== */
const ESCOLAS = {
  minimo: 10,
  produtos: [
    {
      id: "esc-fatia",
      nome: "Fatia duplo recheio",
      descricao: "Embalada individualmente, com adesivo personalizado opcional.",
      massas: { classicas: ["Branca", "Chocolate"], especiais: ["Cenoura"] },
      precos: { Branca: 10, Chocolate: 10, Cenoura: 11 },
      recheios: ["Brigadeiro amargo", "Brigadeiro ao leite", "Brigadeiro branco", "Brigadeiro de ninho"],
      recheioLabel: "recheios",
      maxRecheios: 2,
    },
    {
      id: "esc-bolo",
      nome: "Bolo com muita cobertura",
      descricao: "Cobertura generosa, embalado individualmente e personalizável.",
      massas: { classicas: ["Branca", "Chocolate"], especiais: ["Cenoura"] },
      precos: { Branca: 8.5, Chocolate: 8.5, Cenoura: 9.5 },
      recheios: ["Branca", "Ao leite", "Ninho"],
      recheioLabel: "coberturas",
      maxRecheios: 2,
    },
  ],
  adesivo: 1,
};

/* ============================ NATAL 2026 ============================ */
const NATAL = {
  abertura:
    "O Natal tem sabor de momentos especiais! É tempo de celebrar, reunir quem amamos e criar memórias que ficam para sempre… Neste Natal, deixe a magia acontecer. O sabor fica por nossa conta!",
  secoes: [
    {
      id: "chocotones",
      titulo: "Chocotones",
      nota: "Massas artesanais, feitas na nossa produção.",
      itens: [
        vs("nat-choco-mesclado", "Chocotone Mesclado", "", [["P · ~220 g", 45], ["G · ~1,2 kg", 130]], { imagem: "assets/img/Chocotone Mesclado.jpeg" }),
        vs("nat-choco-ninho-frutas", "Chocotone Ninho e frutas vermelhas", "", [["P · ~220 g", 57], ["G · ~1,2 kg", 160]], { imagem: "assets/img/Chocotone Ninho e frutas vermelhas.jpeg" }),
        vs("nat-choco-brigadeiro-cereja", "Chocotone Brigadeiro branco e cereja", "", [["P · ~220 g", 57], ["G · ~1,2 kg", 160]], { imagem: "assets/img/Chocotone Brigadeiro branco e cereja.jpeg" }),
        vs("nat-choco-ninho-nutella", "Chocotone Ninho com Nutella", "", [["P · ~220 g", 55], ["G · ~1,2 kg", 155]], { imagem: "assets/img/Chocotone Ninho com Nutella.jpeg" }),
        vs("nat-choco-pistache", "Chocotone Pistache e frutas vermelhas", "", [["P · ~220 g", 60], ["G · ~1,2 kg", 170]], { imagem: "assets/img/Chocotone Pistache e frutas vermelhas.jpeg" }),
        vs("nat-choco-doce-leite", "Chocotone Doce de leite com nozes", "", [["P · ~220 g", 55], ["G · ~1,2 kg", 155]], { imagem: "assets/img/Chocotone Doce de leite com nozes.jpeg" }),
      ],
    },
    {
      id: "nakedtone",
      titulo: "Nakedtone",
      itens: [it("nat-nakedtone", "Nakedtone Mesclado", 130, "Aproximadamente 1,1 kg.", { imagem: "assets/img/Nakedtone Mesclado.jpeg" })],
    },
    {
      id: "guirlandas",
      titulo: "Guirlandas",
      nota: "Servem 20 fatias · aproximadamente 24 cm.",
      itens: [
        it("nat-guirlanda-1", "Guirlanda Red Velvet", 230, "1 camada de bolo com cobertura de cream cheese.", { imagem: "assets/img/Guirlanda Red Velvet.jpeg" }),
        it("nat-guirlanda-2", "Guirlanda Red Velvet em camadas", 330, "2 camadas de bolo, 1 de recheio e 1 de cobertura.", { imagem: "assets/img/Guirlanda Red Velvet em camadas.jpeg" }),
        it("nat-guirlanda-brownie", "Guirlanda de Brownie", 270, "Brownie de chocolate com cobertura de brigadeiro ao leite.", { imagem: "assets/img/Guirlanda de Brownie.jpeg" }),
      ],
    },
    {
      id: "bolo-noel",
      titulo: "Bolo Noel",
      nota: "3 camadas de massa branca e 2 de recheio (nozes ou brigadeiro preto e branco).",
      itens: [
        it("nat-noel-15", "Bolo Noel · 15 fatias", 215, "16 cm", { imagem: "assets/img/Bolo Noel · 15 fatias.jpeg" }),
        it("nat-noel-22", "Bolo Noel · 22 fatias", 285, "19 cm", { imagem: "assets/img/Bolo Noel · 22 fatias.jpeg" }),
        it("nat-noel-35", "Bolo Noel · 35 fatias", 340, "24 cm", { imagem: "assets/img/Bolo Noel · 35 fatias.jpeg" }),
      ],
    },
    {
      id: "tortas-natal",
      titulo: "Torta e small cakes",
      itens: [
        it("nat-ferrero", "Torta Ferrero Rocher", 310, "1,5 kg · 10 fatias.", { imagem: "assets/img/Torta Ferrero Rocher.jpeg" }),
        it("nat-small-pistache", "Small Cake branco com pistache", 210, "20 fatias · 19 cm · 2 camadas de massa e 1 de recheio · pistache com frutas vermelhas.", { imagem: "assets/img/Small Cake branco com pistache.jpeg" }),
        it("nat-small-choco", "Small Cake de chocolate", 160, "20 fatias · 19 cm · recheio mesclado, com “Feliz Natal”.", { imagem: "assets/img/Small Cake de chocolate.jpeg" }),
      ],
    },
    {
      id: "travessas-natal",
      titulo: "Travessas",
      itens: [
        vs("nat-trav-mesclada", "Travessa Mesclada", "", [["P · ~550 g", 78], ["G · ~1,5 kg", 195]], { imagem: "assets/img/Travessa Mesclada.jpeg" }),
        vs("nat-trav-red", "Travessa Red Velvet", "", [["P · ~550 g", 78], ["G · ~1,5 kg", 195]], { imagem: "assets/img/travessa red veltet.jpeg" }),
        vs("nat-trav-limao", "Travessa Limão com frutas vermelhas", "", [["P · ~550 g", 78], ["G · ~1,5 kg", 195]]),
        vs("nat-trav-ninho", "Travessa Ninho com morango", "", [["P · ~550 g", 78], ["G · ~1,5 kg", 195]]),
        vs("nat-trav-doce-leite", "Travessa Doce de leite com nozes", "", [["P · ~450 g", 68], ["G · ~1 kg", 170], ["Caixa de acrílico · ~1,2 kg", 205]], { imagem: "assets/img/Travessa Doce de leite com nozes.jpeg" }),
        it("nat-trav-acrilico", "Travessa em caixa de acrílico", 165, "Embalagem especial · aproximadamente 1,2 kg."),
      ],
    },
    {
      id: "pudim-natal",
      titulo: "Pudim",
      itens: [it("nat-pudim", "Pudim", 85, "Aproximadamente 1 kg.", { imagem: "assets/img/Pudim.jpeg" })],
    },
    {
      id: "caseirinhos",
      titulo: "Bolo natalino e rabanada",
      itens: [
        it("nat-bolo-redondo", "Bolo natalino redondo", 30, "Aproximadamente 350 g."),
        it("nat-caseirinho", "Bolo natalino caseirinho", 42, "Aproximadamente 400 g."),
        it("nat-rabanada", "Rabanada assada", 65, "Aproximadamente 600 g."),
      ],
    },
    {
      id: "presentear-natal",
      titulo: "Para presentear",
      itens: [
        vs("nat-brig-natal", "Brigadeiros natalinos", "", [["2 un", 15.5], ["4 un", 28.5], ["5 un", 42], ["10 un", 77]]),
        vs("nat-bombons", "Bombons de chocolate", "Ao leite com nozes ou amargo com passas.", [["5 un", 48], ["10 un", 83]]),
        vs("nat-brig-trufa", "Brigadeiros ou trufas", "", [["5 un", 40], ["10 un", 75]]),
        it("nat-barra", "Barra de chocolate recheada", 46, "Aproximadamente 180 g · ninho com Nutella ou caramelo salgado."),
        it("nat-tabua", "Tábua de doces em formato de árvore de Natal", 125, "Pipoca de cookies, biscoito amanteigado, trufas e estrelinhas de chocolate · aproximadamente 400 g."),
        it("nat-brownies", "Caixa de brownies", 80, "375 g · mosaico de 15 brownies com doce de leite, brigadeiro ao leite e brigadeiro branco."),
        it("nat-barra-frases", "Barra de chocolate com frases", 35),
        it("nat-pipoca-pote", "Potinho de pipoca de cookies", 30, "75 g."),
        vs("nat-amanteigado", "Biscoito amanteigado", "", [["Saquinho 150 g", 17], ["Bomboniere de vidro 150 g", 45]]),
        it("nat-brownie", "Brownie com recheio", 13.5, "Doce de leite ou brigadeiro de ninho."),
        it("nat-kit-coracoes", "Kit com 3 corações quentinhos no potinho", 65),
        it("nat-kit-flores", "Kit com 3 flores de cappuccino no potinho", 70),
        it("nat-caneca", "Caneca natalina com doce", 59, "Um coração quentinho ou flor de cappuccino e um saquinho de pipoca de cookie."),
        it("nat-flor-saquinho", "Flor de cappuccino ou coração quentinho no saquinho", 13.5),
        it("nat-pirulito", "Pirulito Noel ou boneco de neve", 8.5),
        it("nat-bota", "Bota natalina de chocolate maciço ao leite", 32),
        it("nat-estrelinhas", "Estrelinhas de chocolate na bola de acrílico", 27),
        vs("nat-pao-mel", "Pão de mel", "", [["Unidade", 11.5], ["Caixa com 4 un", 52]]),
        vs("nat-alfajor", "Alfajor", "", [["Unidade", 10], ["Na seda", 13]]),
      ],
    },
    {
      id: "kits-natal",
      titulo: "Kits de Natal",
      nota: "Personalize com foto polaroid por + R$ 7,00.",
      itens: [
        it("nat-kit-paz", "Kit Paz", 110, "Bolo natalino redondo, biscoito amanteigado 150 g, caneca e flor de cappuccino. Caixa, seda e fita.", { imagem: "" }),
        it("nat-kit-luz", "Kit Luz", 240, "Cesta aramada, caneca, flor de cappuccino, coração quentinho, pipoca de cookies 100 g, pão de mel, pão salgado grande, barra de chocolate e caseirinho marmorizado ou de chocolate."),
        it("nat-kit-feliz", "Kit Feliz Natal", 140, "Pão salgado grande, chocotone P 200 g, biscoito amanteigado 150 g, flor de cappuccino e pão de mel. Caixa, seda e fita."),
      ],
    },
    {
      id: "zero-natal",
      titulo: "Linha Zero Açúcar",
      nota: "Itens marcados como zero glúten também atendem essa restrição.",
      itens: [
        it("nat-zero-choco-mesclado", "Chocotone mesclado zero açúcar", 65, "P · ~200 g", { tags: ["zero açúcar", "zero glúten"] }),
        it("nat-zero-choco-nozes", "Chocotone de nozes com doce de leite zero açúcar", 65, "P · ~200 g", { tags: ["zero açúcar", "zero glúten"] }),
        it("nat-zero-brownie", "Brownie de chocolate com ganache zero açúcar", 350, "Aproximadamente 800 g.", { tags: ["zero açúcar", "zero glúten"] }),
        it("nat-zero-pudim", "Pudim zero açúcar", 145, "Aproximadamente 1 kg.", { tags: ["zero açúcar"] }),
        vs("nat-zero-trufas", "Trufas zero açúcar", "Ao leite, brancas ou amargas.", [["5 un", 55], ["10 un", 110]], { tags: ["zero açúcar"] }),
        vs("nat-zero-travessa", "Travessa mesclada com morango zero açúcar", "", [["P · ~600 g", 125], ["G · ~1,3 kg", 235]], { tags: ["zero açúcar"] }),
        it("nat-kit-prosperidade", "Kit Prosperidade", 180, "Chocotone zero mesclado P, caneca natalina, caixa com 5 trufas e mini pudim zero. Caixa, seda e fita. Foto polaroid + R$ 7,00.", { tags: ["zero açúcar"] }),
      ],
    },
  ],
};

/* ======================= NATAL CORPORATIVO 2026 ======================= */
const CORPORATIVO = {
  abertura:
    "O Natal é tempo de celebrar conquistas, fortalecer laços e demonstrar gratidão. Transforme seus presentes corporativos em experiências especiais, encantando colaboradores, clientes e parceiros com produtos artesanais.",
  destaque: "Fazemos a tag personalizada da sua empresa: + R$ 1,00 por unidade.",
  tag: 1,
  faixas: [
    { id: "un", label: "Unidade" },
    { id: "f25", label: "Acima de 25" },
    { id: "f50", label: "Acima de 50" },
    { id: "f100", label: "Acima de 100" },
  ],
  itens: [
    { id: "co-alfajor-saquinho", nome: "Alfajor no saquinho", precos: [10, 9.5, 9, 8] },
    { id: "co-alfajor-seda", nome: "Alfajor na seda", precos: [13, 12.5, 12, 11] },
    { id: "co-pao-mel", nome: "Pão de mel recheado com doce de leite", precos: [11.5, 10.5, 10, 9.5] },
    { id: "co-amanteigado150", nome: "Biscoito amanteigado 150 g", precos: [17, 16.5, 16, 15] },
    { id: "co-amanteigado75", nome: "Biscoito amanteigado 75 g", precos: [10, 9.5, 8.5, 7.5] },
    { id: "co-mini-cla", nome: "Mini Naked · massa branca ou chocolate", precos: [6, 5.5, 5, 4.5], nota: "Recheios: doce de leite, brigadeiro ao leite, brigadeiro branco ou de ninho." },
    { id: "co-mini-esp", nome: "Mini Naked · massa cenoura ou red velvet", precos: [7.5, 7, 6.5, 6] },
    { id: "co-bola", nome: "Bola acrílica com estrelinhas", precos: [27, 26, 25.5, 24] },
    { id: "co-chocotone", nome: "Mini chocotone mesclado 200 g", precos: [45, 40, 39, 37.5] },
    { id: "co-flor", nome: "Saquinho com flor de cappuccino", precos: [13.5, 13, 12, 11] },
    { id: "co-coracao", nome: "Saquinho com coração quentinho", precos: [13.5, 13, 12, 11], nota: "Valor a confirmar." },
    { id: "co-brig4", nome: "Brigadeiros natalinos · kit com 4 na caixinha", precos: [28.5, 27.5, 26.5, 25.5] },
    { id: "co-brig2", nome: "Brigadeiros natalinos · kit com 2 na caixinha", precos: [15.5, 14.5, 13.5, 12.5] },
    { id: "co-bota", nome: "Bota natalina de chocolate maciço", precos: [27, 26, 25, 23] },
    { id: "co-brownie", nome: "Brownie com recheio de doce de leite", precos: [13, 12.5, 12, 11] },
    { id: "co-pipoca65", nome: "Pipoca de cookies · saquinho 65 g", precos: [17, 16, 15.5, 15] },
    { id: "co-pipoca75", nome: "Pipoca de cookies · potinho 75 g", precos: [30, 29.5, 29, 28] },
  ],
};

/* ============================== GALERIA ============================== */
const GALERIA = [
  { src: "assets/img/galeria-bolo-assinatura.jpg", alt: "Bolo de casamento com flores rosas e o selo Delícias da Lili" },
  { src: "assets/img/galeria-bolo-branco.jpg", alt: "Bolo de dois andares branco com rosas" },
  { src: "assets/img/galeria-bolo-mae.jpg", alt: "Bolo com flores e a palavra Mãe escrita em chocolate" },
  { src: "assets/img/galeria-bolos-mesa.jpg", alt: "Bolos de festa em suportes de cobre sobre mesa de madeira" },
  { src: "assets/img/galeria-bolo-andares.jpg", alt: "Bolo de três andares com flores" },
  { src: "assets/img/galeria-travessa-morango.jpg", alt: "Travessa de morango com chantilly" },
  { src: "assets/img/galeria-alfajor.jpg", alt: "Alfajor cortado ao meio com recheio de doce de leite" },
  { src: "assets/img/galeria-doces.jpg", alt: "Doces artesanais da Delícias da Lili" },
];
