// Receitas de desenho de cada astro, num disco de raio 60 centrado em (0, 0).
// bands: [y, altura, cor, opacidade] — faixas fixas (nuvens de gigantes gasosos).
// features: ['blob', x, y, rx, ry, cor, opacidade] | ['crater', x, y, r] — deslizam para simular a rotação;
//   mantenha |x| + raio < 58 para a emenda do giro não aparecer.
// spin: segundos para uma volta. rings: { tilt, ry (achatamento), list: [raio, espessura, cor, opacidade] }.
// squash: achata o astro na vertical (Haumea e as luas-batata de Marte).
export const ART = {
  sol: {
    star: true,
    base: '#ffbe45',
    glow: '#ffb43c',
    spin: 70,
    features: [
      ['blob', -28, -12, 14, 9, '#ff8a1f', 0.35],
      ['blob', 22, 22, 16, 8, '#fff1b8', 0.35],
      ['blob', -8, 36, 10, 6, '#ff7a1a', 0.4],
      ['blob', 30, -28, 12, 7, '#ffe08a', 0.35],
      ['blob', -40, 20, 9, 6, '#fff1b8', 0.3],
    ],
  },
  mercurio: {
    base: '#8f877c',
    spin: 55,
    features: [
      ['blob', 5, -30, 16, 8, '#6f675e', 0.5],
      ['crater', -25, -20, 9],
      ['crater', 15, 10, 12],
      ['crater', -5, 35, 7],
      ['crater', 35, -25, 6],
      ['crater', -38, 15, 5],
    ],
  },
  venus: {
    base: '#e2bd72',
    spin: 90,
    bands: [
      [-40, 10, '#f3dca6', 0.6],
      [-15, 14, '#c99b52', 0.45],
      [12, 10, '#f6e2b0', 0.5],
      [32, 12, '#cf9f5a', 0.4],
    ],
    features: [
      ['blob', -20, -5, 22, 6, '#f8e8c0', 0.4],
      ['blob', 25, 20, 18, 5, '#fbefcf', 0.35],
      ['blob', 0, -30, 20, 5, '#c28d45', 0.3],
    ],
  },
  terra: {
    base: '#1f5fae',
    glow: '#6fb8ff',
    spin: 40,
    caps: '#eef6ff',
    features: [
      ['blob', -30, -12, 14, 20, '#4f9a5a', 1],
      ['blob', -22, 18, 8, 14, '#5aa760', 1],
      ['blob', 18, -18, 16, 11, '#6b8f4e', 1],
      ['blob', 26, 6, 10, 14, '#c9a467', 0.9],
      ['blob', 5, 30, 9, 6, '#4f9a5a', 1],
    ],
    clouds: {
      spin: 26,
      features: [
        ['blob', -20, -30, 18, 4, '#ffffff', 0.8],
        ['blob', 25, 12, 16, 4, '#ffffff', 0.7],
        ['blob', -5, 22, 20, 3.5, '#ffffff', 0.75],
        ['blob', 35, -35, 10, 3, '#ffffff', 0.6],
        ['blob', -40, 40, 12, 3, '#ffffff', 0.6],
      ],
    },
  },
  lua: {
    base: '#bdb9b0',
    spin: 80,
    features: [
      ['blob', -18, -15, 18, 13, '#8d8a83', 0.7],
      ['blob', 12, 8, 14, 10, '#8d8a83', 0.6],
      ['blob', 25, -25, 8, 6, '#8d8a83', 0.6],
      ['crater', -30, 25, 7],
      ['crater', 30, 30, 6],
      ['crater', 0, -38, 5],
      ['crater', -42, -5, 4],
    ],
  },
  marte: {
    base: '#c1502e',
    glow: '#ff8a5c',
    spin: 42,
    caps: '#fbeee6',
    features: [
      ['blob', -25, -5, 18, 9, '#7a2e1a', 0.7],
      ['blob', 15, 15, 14, 7, '#8e3a22', 0.6],
      ['blob', 28, -20, 10, 6, '#7a2e1a', 0.5],
      ['blob', -10, 30, 16, 4, '#5e2414', 0.5],
    ],
  },
  jupiter: {
    base: '#d8b48a',
    spin: 22,
    bands: [
      [-60, 14, '#a86f4a', 0.9],
      [-46, 9, '#efd9b8', 0.9],
      [-35, 9, '#b9784e', 0.85],
      [-22, 8, '#f3e2c6', 0.9],
      [-12, 7, '#c99a6c', 0.7],
      [-3, 8, '#f6ead4', 0.9],
      [7, 10, '#c08458', 0.85],
      [19, 7, '#ead0aa', 0.9],
      [28, 9, '#a96f48', 0.8],
      [39, 8, '#e3c49c', 0.9],
      [49, 14, '#9c6642', 0.85],
    ],
    features: [
      ['blob', 22, 22, 13, 7.5, '#c4543a', 0.95],
      ['blob', 22, 22, 8, 4, '#d9744f', 0.9],
      ['blob', -30, -38, 6, 2.5, '#fff7e6', 0.8],
      ['blob', -10, 32, 5, 2, '#fff7e6', 0.7],
      ['blob', 40, -15, 7, 2.5, '#fff1dc', 0.6],
    ],
  },
  saturno: {
    base: '#e3cf9b',
    spin: 24,
    bands: [
      [-60, 18, '#c9a96b', 0.8],
      [-40, 10, '#efe0b6', 0.8],
      [-28, 8, '#d6b77d', 0.7],
      [-12, 10, '#f2e6c4', 0.8],
      [4, 12, '#dcc08a', 0.7],
      [22, 10, '#efe0b6', 0.7],
      [38, 22, '#c7a468', 0.75],
    ],
    features: [
      ['blob', -20, -46, 14, 5, '#f7eccb', 0.5],
      ['blob', 25, 12, 16, 3, '#f6e9c6', 0.4],
    ],
    rings: {
      tilt: -14,
      ry: 0.3,
      list: [
        [72, 3, '#bfa774', 0.6],
        [80, 6, '#e8d6a6', 0.85],
        [88, 2, '#a48c5c', 0.5],
        [93, 4, '#d8c497', 0.7],
      ],
    },
  },
  urano: {
    base: '#a4e3ea',
    glow: '#9fe0e6',
    spin: 34,
    bands: [
      [-60, 20, '#c6f0f3', 0.4],
      [20, 40, '#8ad1da', 0.35],
    ],
    rings: {
      tilt: -82,
      ry: 0.22,
      list: [
        [76, 1.2, '#d5f6fa', 0.6],
        [82, 1, '#d5f6fa', 0.45],
      ],
    },
  },
  netuno: {
    base: '#3a62d6',
    glow: '#5b8cff',
    spin: 28,
    bands: [
      [-40, 8, '#5b86ee', 0.4],
      [10, 10, '#2c4fb8', 0.5],
      [35, 6, '#6b95ff', 0.35],
    ],
    features: [
      ['blob', -15, 10, 13, 8, '#1d3485', 0.85],
      ['blob', -12, 0, 10, 2, '#e6efff', 0.7],
      ['blob', 25, -28, 12, 2, '#e6efff', 0.55],
    ],
  },
  plutao: {
    base: '#c9a585',
    spin: 65,
    features: [
      ['blob', -30, -5, 22, 14, '#6b4434', 0.8],
      ['blob', 8, 10, 13, 12, '#f1e6d4', 0.95],
      ['blob', 22, 6, 11, 11, '#f1e6d4', 0.95],
      ['blob', 15, 22, 10, 8, '#f1e6d4', 0.95],
      ['crater', -10, -35, 4],
    ],
  },

  // ---------- Planetas anões ----------
  ceres: {
    base: '#7d7a76',
    spin: 30,
    features: [
      ['crater', -20, -10, 10],
      ['crater', 20, 15, 7],
      ['crater', -5, 30, 5],
      ['blob', 10, -5, 2.5, 2, '#ffffff', 0.95],
      ['blob', 13, -3, 1.5, 1.2, '#ffffff', 0.9],
    ],
  },
  eris: {
    base: '#eef1f5',
    glow: '#eef1f5',
    spin: 90,
    features: [
      ['blob', -15, -10, 20, 10, '#d7dde6', 0.6],
      ['blob', 20, 20, 14, 8, '#dfe4ec', 0.6],
    ],
  },
  haumea: {
    base: '#e6e3df',
    squash: 0.6,
    spin: 6,
    features: [['blob', 20, 10, 9, 8, '#a8564a', 0.7]],
    rings: { tilt: 0, ry: 0.32, list: [[96, 1.5, '#d8d4ce', 0.6]] },
  },
  makemake: {
    base: '#b9744f',
    spin: 40,
    features: [
      ['blob', -15, -10, 20, 12, '#d89a72', 0.7],
      ['blob', 20, 20, 12, 8, '#8e5236', 0.6],
    ],
  },

  // ---------- Luas ----------
  fobos: {
    base: '#7c6f64',
    squash: 0.72,
    spin: 20,
    features: [
      ['crater', -15, -5, 12],
      ['crater', 20, 10, 6],
      ['crater', 5, -25, 5],
    ],
  },
  deimos: {
    base: '#9b8f82',
    squash: 0.78,
    spin: 30,
    features: [
      ['crater', 10, 5, 6],
      ['crater', -15, -10, 5],
    ],
  },
  io: {
    base: '#e8c45a',
    spin: 36,
    features: [
      ['blob', -20, -10, 6, 5, '#b5651d', 0.9],
      ['blob', 18, 15, 7, 5, '#3d2a14', 0.8],
      ['blob', 5, -30, 9, 6, '#f4e28a', 0.8],
      ['blob', -30, 25, 8, 5, '#d9822b', 0.8],
      ['blob', 30, -15, 5, 4, '#7a3b10', 0.85],
      ['blob', -5, 35, 10, 5, '#fff3b0', 0.6],
    ],
  },
  europa: {
    base: '#e9e1d3',
    spin: 44,
    features: [
      ['blob', -10, -5, 40, 1.5, '#9c6b45', 0.7],
      ['blob', 10, 15, 35, 1.2, '#9c6b45', 0.6],
      ['blob', 0, -25, 30, 1.2, '#a8774f', 0.6],
      ['blob', -15, 30, 25, 1, '#9c6b45', 0.55],
      ['blob', 20, -40, 18, 1, '#9c6b45', 0.5],
    ],
  },
  ganimedes: {
    base: '#8f8577',
    spin: 50,
    features: [
      ['blob', -20, -10, 20, 16, '#5e554b', 0.8],
      ['blob', 25, 20, 14, 10, '#5e554b', 0.7],
      ['blob', 15, -30, 10, 6, '#b8ad9c', 0.7],
      ['crater', -30, 30, 4],
      ['crater', 30, -10, 3],
    ],
  },
  calisto: {
    base: '#4f4840',
    spin: 56,
    features: [
      ['crater', -30, -20, 6],
      ['crater', 10, -35, 5],
      ['crater', 25, 10, 7],
      ['crater', -10, 20, 5],
      ['crater', 35, 35, 4],
      ['crater', -40, 35, 4],
      ['blob', 0, 0, 4, 4, '#d9d2c5', 0.8],
      ['blob', -20, 5, 3, 3, '#d9d2c5', 0.7],
      ['blob', 30, -25, 3, 3, '#d9d2c5', 0.7],
    ],
  },
  tita: {
    base: '#d99a3c',
    glow: '#f0b45a',
    spin: 60,
    bands: [
      [-60, 30, '#e7b25b', 0.6],
      [-10, 25, '#c98a32', 0.4],
      [20, 40, '#b7782a', 0.4],
    ],
  },
  reia: {
    base: '#b5b0a8',
    spin: 48,
    features: [
      ['crater', -25, -15, 8],
      ['crater', 20, 20, 6],
      ['crater', 5, -35, 5],
      ['crater', -10, 30, 4],
      ['blob', 30, -20, 8, 5, '#d8d4cc', 0.6],
    ],
  },
  japeto: {
    base: '#d8d2c6',
    spin: 40,
    features: [
      ['blob', -25, 0, 30, 55, '#2c2620', 0.95],
      ['blob', 0, 0, 55, 1.2, '#8c8478', 0.6],
    ],
  },
  encelado: {
    base: '#f4f8ff',
    glow: '#cfe8ff',
    spin: 44,
    features: [
      ['blob', -10, 40, 20, 1.5, '#7fc8ff', 0.8],
      ['blob', 10, 46, 16, 1.2, '#7fc8ff', 0.8],
      ['blob', 0, 34, 18, 1.2, '#7fc8ff', 0.7],
      ['crater', -20, -25, 5],
      ['crater', 15, -10, 4],
    ],
  },
  mimas: {
    base: '#b9b6b0',
    spin: 50,
    features: [
      ['crater', -18, -5, 20],
      ['blob', -18, -5, 4, 4, '#8f8c86', 0.9],
      ['crater', 25, 20, 5],
      ['crater', 20, -30, 4],
    ],
  },
  titania: {
    base: '#a59a91',
    spin: 46,
    features: [
      ['blob', -10, 0, 40, 2, '#6f655c', 0.6],
      ['crater', -20, -25, 6],
      ['crater', 20, 20, 5],
      ['crater', 25, -15, 4],
    ],
  },
  miranda: {
    base: '#a7a6a3',
    spin: 40,
    features: [
      ['blob', -15, 5, 18, 22, '#77736c', 0.6],
      ['blob', 20, -10, 12, 15, '#c9c6c0', 0.6],
      ['blob', 10, 25, 16, 6, '#6b665f', 0.6],
    ],
  },
  tritao: {
    base: '#d9c3c0',
    spin: 46,
    caps: '#f8efed',
    features: [
      ['blob', -15, 25, 30, 18, '#f1e3de', 0.8],
      ['blob', 10, -10, 10, 6, '#9f8a86', 0.6],
      ['blob', -20, -20, 6, 3, '#7a6965', 0.7],
      ['blob', 25, 15, 4, 2, '#5f504c', 0.7],
    ],
  },
  caronte: {
    base: '#9e9790',
    spin: 50,
    features: [
      ['blob', 0, -50, 24, 10, '#8a4a3a', 0.85],
      ['blob', 0, 30, 30, 10, '#8a837c', 0.6],
      ['crater', -20, 10, 6],
      ['crater', 15, 20, 5],
    ],
  },
}
