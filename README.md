# Abissal

Um documentário interativo sobre o oceano e a vida marinha: espécies desenhadas e animadas, sons reais, uma descida em escala até 10.935 m, naufrágios, comparador de tamanhos e a relação do Brasil com o mar.

Feito com React, Vite e Framer Motion — projeto de estudo de frontend.

## Rodando localmente

```bash
npm install
npm run dev
```

## Deploy

A cada push na branch `main`, o GitHub Actions (`.github/workflows/deploy.yml`) gera o build e publica no GitHub Pages.

## Créditos

- **Fotos** (`public/photos`): Wikimedia Commons, com autor e licença exibidos em cada página de espécie (veja `src/data/photos.js`).
- **Sons** (`public/sounds`): gravações da NOAA e de autores do Wikimedia Commons / xeno-canto, com crédito e licença no player (veja `src/data/sounds.js`).
- Desenhos dos animais: SVGs originais do projeto.
