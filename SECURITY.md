# Segurança

Encontrou uma falha neste repositório, em opro.ac ou no Rescate Paraguay? Avise em particular, sem abrir uma issue pública:
[Reportar vulnerabilidade](https://github.com/ofakenot/opro/security/advisories/new).

Diga o endereço da página, como repetir o problema e o que ele permite fazer. Não acesse dados de outras pessoas.

## Regras deste repositório

- Ele é público: nenhuma senha, chave privada ou token entra aqui. A chave do Firebase em `rescate/config.js` é pública por natureza; quem protege os dados são as regras do Firestore.
- Cada página tem uma Content-Security-Policy. Serviço externo novo precisa entrar nela, e script fica em arquivo, nunca embutido no HTML.
- Texto vindo de fora passa por `esc()` antes de ir para a tela.
