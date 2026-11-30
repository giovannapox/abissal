// Prefixa arquivos de public/ com o caminho-base do site (no GitHub Pages: /nome-do-repo/).
export const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, '')
