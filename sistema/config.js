// Endereço do servidor em servidor/opro-worker.js, que guarda as chaves da TomTom e da Windy em segredo.
// Vazio: as camadas com chave só funcionam no navegador do dono, que cola as chaves em /sistema/?chaves
// Ao preencher, inclua o mesmo endereço no connect-src da Content-Security-Policy em index.html, senão o navegador bloqueia.
export const RELE='https://opro-sistema.charleswilly-digital.workers.dev';
