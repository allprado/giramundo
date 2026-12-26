# Giramundo

Jogo de perguntas sobre países para tablets Android, em paisagem, para 2 jogadores ou equipes no mesmo aparelho. Funciona sem internet.

- Abrir no Android Studio: File > Open, nesta pasta. Se o Studio pedir, aceite baixar o Gradle e o SDK 34.
- Jogar online: https://allprado.github.io/giramundo/ (publicado a partir de `docs/index.html`, uma cópia do `Giramundo.html`).
- Jogar no navegador ou no Chromebook: baixe o `Giramundo.html` e abra no Chrome. É o jogo inteiro em um arquivo só, gerado a partir de `app/src/main/assets/www`.
- Testar no computador: abra `app/src/main/assets/www/index.html` no Chrome.
- Perguntas: `app/src/main/assets/www/perguntas.js`. Cada linha traz a pergunta, a resposta certa, 4 erradas e `1` no fim se for de nível fácil; a ordem é embaralhada no jogo.
- Capitais: `capitais.js`, na mesma pasta.
- Metas de pontos, valor de cada tentativa e tempo: `METAS`, `VALOR` e `TEMPO` (e `TEMPO_MAPA`, no desafio do mapa), no início de `jogo.js`.
- `app/teste.keystore` é uma chave de teste. Para publicar na Play Store, crie uma chave própria e atualize o `targetSdk`.

Mapa: Natural Earth (domínio público). Bandeiras: flag-icons (MIT). Fontes: Lilita One e Nunito (OFL).

## Pasta ferramentas

Scripts e textos usados para gerar o mapa, as bandeiras e o banco de perguntas. São referência: os caminhos neles precisam de ajuste para rodar em outro computador, e o app não depende deles.

## Créditos dos hinos

Os trechos do Desafio do Hino (`hinos.js`) foram adaptados dos arranjos MIDI de [National Anthems of the World — OpenTTD Base Music](https://github.com/Maicarons/openttd-national-anthem), de Maicarons, sob licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Foram recortados, simplificados e convertidos em notas tocadas pelo próprio jogo. Os da Suíça e da Croácia vêm de arquivos livres de Rabanus Flavus no Wikimedia Commons. As letras são trechos anteriores a 1929, em tradução livre; nos hinos de letra recente ou sem letra, o jogo mostra uma pista.
