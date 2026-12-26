# Grau Zero

Corrida antigravidade para navegador, no espírito de WipeOut XL, com dois visuais: 1-bit em dither e colorido em estilo SNES, com paleta fixa por pista. Os dois rodam em 640×430.

| SNES | 1-bit |
|---|---|
| ![Visual SNES](imagens/snes.png) | ![Visual 1-bit](imagens/1bit.png) |

## Como jogar

Abra o `index.html` em um navegador com WebGL 2. Não há instalação, dependências nem etapa de build.

| Tecla | Ação |
|---|---|
| ← → | Dirigir |
| ↑ / ↓ | Acelerar / frear |
| A / D | Freio aéreo, para curvas fechadas |
| Espaço | Usar arma |
| F | Absorver a arma e recuperar escudo |
| V | Trocar o visual |
| P / M | Pausa / som |

No celular, os botões aparecem na tela e a nave acelera sozinha.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Página e botões de toque |
| `pista.js` | Matemática, fonte, circuitos e malhas 3D |
| `render.js` | WebGL 2 e visual 1-bit |
| `snes.js` | Visual SNES: cores, paletas, HUD e menus |
| `som.js` | Efeitos sonoros, só com ruídos |
| `jogo.js` | Física, adversárias, armas, HUD 1-bit e menus |

O tamanho das naves (desenho e colisão) é a constante `ESC`, no começo de `jogo.js`.

No visual SNES, a cena é renderizada com 2×2 amostras por pixel. Se o aparelho não der conta, o jogo passa sozinho para 1 amostra (função `ritmo`, em `jogo.js`).
