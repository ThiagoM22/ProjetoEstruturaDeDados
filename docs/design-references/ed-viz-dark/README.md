# ED Viz — protótipo dark (System 7)

Protótipo isolado da home do ED Viz na direção do [hank.bond](https://hank.bond/), com tema escuro. Não é a home de produção: `index.html` e `css/landing.css` continuam intactos.

## Ver

Com o dev server ativo:

```text
http://localhost:5199/docs/design-references/ed-viz-dark/
```

## Direção

- Mac clássico / System 7 em dark: menu bar, janelas com barra listrada, Finder list, botões biselados e dither 1-bit.
- Desktop `#141414` com dither `#1f1f1f`; janelas `#202020`; chrome `#2b2b2b`.
- Texto creme `#f3eddc`; secundário `#c4bca9`; acento mint `#62ffb0`.
- ChicagoFLF para chrome e display; Espy Sans Revived Ten para texto; Cozette para código e metadados.
- A janela do Visualizador usa a captura real e responsiva (desktop/tablet/telefone), não um mockup.
- O desafio é funcional em CSS puro (`:has`), sem JavaScript.

## Fontes

- **ChicagoFLF** — Robin Casady, domínio público (pacote `chicago.css`).
- **Espy Sans Revived Ten** — Keith Martin, [thatkeith.com](https://thatkeith.com/articles/espy-sans-revived/), download gratuito; creditar o autor.
- **Cozette** — Slavfox / the-moonwitch, licença MIT.

## Escopo

Este protótipo serve para validar a direção visual antes de qualquer substituição. O conteúdo da home atual (hero, desafio, trilha e fecho) foi reaproveitado apenas como matéria-prima; a composição e o sistema visual são novos.
