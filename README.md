# Odisseia Interativa

Uma viagem interativa por vários mundos do conhecimento. Cada tema é um capítulo, com animações, sons e coleções próprias.

- **Capítulo I · Abissal**: um documentário interativo sobre o oceano e a vida marinha, com espécies desenhadas e animadas, sons reais, uma descida em escala até 10.935 m, naufrágios, comparador de tamanhos e a relação do Brasil com o mar.
- **Capítulo II · Cosmos**: o espaço, com sistema solar animado nas posições aproximadas de hoje, uma página para cada astro (seu peso, seu pulo e sua idade lá) e uma viagem rolando a página da superfície da Terra até Andrômeda. Tem também abas de rotação e eixo, planetas anões, fenômenos da Terra (Sol da meia-noite, estações, fases da Lua, eclipses, auroras), universo extremo (buracos negros, quasares, raios cósmicos, luz Cherenkov e o CTAO no Atacama) o céu da sua cidade com e sem poluição luminosa, uma comparação de tamanhos da Lua até VY Canis Majoris uma nave para voar em 3D dos planetas até a teia cósmica, a história do universo do Big Bang à última luz, experimentos "E se…?" e vida no universo. Funciona no celular, com controles de toque na nave.

Feito com React, Vite e Framer Motion — projeto de estudo de frontend.

## Rodando localmente

```bash
npm install
npm run dev
```

## Estrutura

```
src/
  App.jsx          roteador do site: #/<tema>/<caminho>, carrega cada tema sob demanda
  core/            peças compartilhadas entre os temas (SplitText, Counter, usePointer, rotas…)
  worlds/
    index.js       lista de capítulos
    abissal/       o tema inteiro: manifest.js, World.jsx, telas, componentes, dados e CSS
```

O CSS de cada tema é isolado automaticamente: o `vite.config.js` prefixa as regras de `src/worlds/<id>/` com `:root[data-world="<id>"]`, e o `App.jsx` coloca esse atributo no `<html>`.

**Para criar um tema:** crie `src/worlds/<id>/` com um `manifest.js` e um `World.jsx`, adicione o manifest em `src/worlds/index.js` e o id na lista `WORLDS` do `vite.config.js`.

Links antigos do Abissal (`#/animal/orca`, `#/aquario/<código>`) são redirecionados para `#/abissal/...`.

## Deploy

A cada push na branch `main`, o GitHub Actions (`.github/workflows/deploy.yml`) gera o build e publica no GitHub Pages.

## Créditos

- **Fotos** (`public/photos`): Wikimedia Commons, com autor e licença exibidos em cada página de espécie (veja `src/worlds/abissal/data/photos.js`).
- **Sons** (`public/sounds`): gravações da NOAA e de autores do Wikimedia Commons / xeno-canto, com crédito e licença no player (veja `src/worlds/abissal/data/sounds.js`).
- Desenhos dos animais: SVGs originais do projeto.
