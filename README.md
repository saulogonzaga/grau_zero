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
| `render.js` | WebGL 2, visual 1-bit e sequência de passadas |
| `efeitos.js` | Efeitos do visual SNES |
| `snes.js` | Visual SNES: cores, paletas, HUD e menus |
| `som.js` | Efeitos sonoros, só com ruídos |
| `jogo.js` | Física, adversárias, armas, HUD 1-bit e menus |

O tamanho das naves (desenho e colisão) é a constante `ESC`, no começo de `jogo.js`.

## Efeitos do visual SNES

Entram na imagem nesta ordem, todos gerados por código, sem arquivos de textura:

1. **Ruído procedural:** desgaste e manchas no asfalto, concreto, rocha e casco.
2. **Normal mapping:** relevo desses materiais reagindo à luz.
3. **Oclusão ambiente:** escurece cantos, juntas e o chão sob as naves.
4. **Sombra direcional suave:** mapa de sombra de 2048×2048, com penumbra que abre com a distância.
5. **Clear coat:** verniz com Fresnel e brilho sobre a pintura das naves.
6. **Reflexo planar:** a cena espelhada no asfalto, mais forte na pista de chuva.
7. **Bloom dos emissivos:** só o que emite luz brilha para fora.

No fim, tudo passa pela paleta fixa da pista, com um pontilhado 4×4.

São três níveis de qualidade (`nivel`, em `render.js`). O jogo começa no completo. Se ficar abaixo de cerca de 40 quadros por segundo por 3 segundos, desce para 1 amostra por pixel e, se ainda precisar, desliga o reflexo e reduz as amostras de luz (função `ritmo`, em `jogo.js`).
