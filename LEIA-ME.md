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

## Segurança e privacidade

- Este projeto é um site estático: não possui servidor próprio, banco de dados, autenticação, sistema de pagamento ou API privada.
- Tudo que está em HTML, CSS e JavaScript — inclusive `assets/js/data.js` — é público para quem abre o site. Não coloque senhas, tokens, chaves privadas ou credenciais nesses arquivos.
- O carrinho existe apenas na memória da página e é perdido ao recarregar ou fechar a aba. Ao finalizar, o conteúdo do pedido é incluído em uma mensagem enviada ao WhatsApp da loja.
- `index.html` declara uma CSP: scripts são permitidos apenas da própria origem; estilos locais/inline e Google Fonts são permitidos; imagens são locais ou `data:`; o mapa permite conteúdo de `https://www.google.com`. Ao adicionar novos serviços externos, revise a política antes de liberar novas origens.
- A CSP em `meta` é uma proteção adicional e não substitui cabeçalhos HTTP de segurança. Quando a hospedagem/CDN permitir, configure também cabeçalhos como HSTS, `X-Content-Type-Options` e `frame-ancestors` via CSP no cabeçalho de resposta.
- Mantenha o repositório sem arquivos `.env`, certificados, chaves ou dumps de dados. O `.gitignore` impede novos commits desses arquivos, mas não remove segredos que já tenham sido publicados no histórico; em caso de exposição, revogue/rotacione a credencial imediatamente.
