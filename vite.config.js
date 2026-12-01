import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import prefixSelector from 'postcss-prefix-selector'

// Áreas com CSS próprio (id → pasta). O CSS de um tema já carregado continua na página quando se troca de tema,
// então cada regra da pasta ganha o prefixo :root[data-world="<id>"] e só vale dentro dele.
const SCOPES = {
  odisseia: 'src/portal',
  abissal: 'src/worlds/abissal',
  cosmos: 'src/worlds/cosmos',
}

const scope = ([id, dir]) =>
  prefixSelector({
    prefix: `:root[data-world="${id}"]`,
    includeFiles: [new RegExp(dir.split('/').join('[\\\\/]') + '[\\\\/]')],
    transform(prefix, selector, prefixed) {
      // ":root" e "html" são o próprio elemento que recebe o data-world.
      if (selector.startsWith(':root')) return prefix + selector.slice(5)
      if (selector.startsWith('html')) return prefix + selector.slice(4)
      return prefixed
    },
  })

export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: Object.entries(SCOPES).map(scope) } },
  // No GitHub Pages o site fica em /<nome-do-repo>/; o workflow define BASE_PATH.
  base: process.env.BASE_PATH || '/',
})
