# Delícias da Lili — site

Site estático (HTML, CSS e JavaScript puro). Não precisa de instalação nem de servidor de banco de dados.

## Como abrir

- Clique duas vezes em `index.html`, ou
- No terminal, dentro desta pasta: `python -m http.server 8123` e abra `http://127.0.0.1:8123`.

## O que trocar, e onde

| O que | Arquivo | Onde |
|---|---|---|
| Número do WhatsApp | `assets/js/data.js` | `CONFIG.whatsapp` — só números, com `55` e DDD. Ex.: `"5532988752490"` |
| Telefone fixo, endereço, Instagram, mapa | `assets/js/data.js` | objeto `CONFIG` |
| Preços, produtos, descrições, seções | `assets/js/data.js` | listas `CAFETERIA`, `BRIGADEIROS`, `LEMBRANCINHAS`, `SOBREMESAS`, `PRESENTEAR`, `KITS_ENCOMENDA`, `ESCOLAS`, `NATAL`, `CORPORATIVO` |
| Tabelas do montador de bolo | `assets/js/data.js` | objeto `BOLOS` (A = 1 e 2 andares, B = Naked Cake, C = 3 e 4 andares) |
| Logo | `assets/img/logo.jpg` | troque o arquivo mantendo o nome |
| Fotos da galeria | `assets/img/galeria-*.jpg` | troque os arquivos e ajuste os textos em `GALERIA` (no `data.js`) |
| Foto de um produto | `assets/js/data.js` | campo `imagem: "assets/img/arquivo.jpg"` no item. Vazio = placeholder com o selo |

Preços são números com ponto decimal: `8.9` vira R$ 8,90. Item sem preço fixo usa `consultar: true`.

## Observações

- O carrinho fica na memória da página: some ao recarregar, como pedido no projeto.
- Todo valor é apresentado como estimado, sujeito a confirmação no WhatsApp.
- As fotos de produto são placeholders de propósito. Use apenas fotos reais da loja.
