# Guia de estruturas de dados — design

- **Data:** 2026-12-22
- **Status:** aguardando aprovação
- **Escolha do usuário:** abordagem A — uma página própria (`guia.html`) entre a Landing e o Visualizador.

## Intenção e por quê

O ED Viz hoje leva o estudante da Landing direto ao Visualizador. O índice `#estruturas` mostra cinco cartões com uma frase por estrutura e abre só um exemplo de cada; os outros 15 exemplos só aparecem no seletor de dentro do app.

O pedido é uma tela de **documentação** — um passo de leitura simples antes de usar o Visualizador — em que cada estrutura é explicada e onde ficam acessíveis **todos os exemplos** que o projeto já tem. A tela segue o design system atual (Landing: canvas `#09090D`, Ocean `#35B8C8`, Geist/Geist Mono, hairlines) e entra no fluxo como terceira superfície:

```
Landing → Guia (explica + lista todos os exemplos) → Visualizador
```

## Objetivos

- Explicar, em linguagem simples, as 5 estruturas (Array, Pilha, Fila, Lista encadeada, Árvore binária) e como o desenho de cada uma é lido no Visualizador.
- Listar, numa mesma tela, os **16 exemplos** agrupados por estrutura, cada um abrindo o exemplo certo no Visualizador.
- Ser uma referência linkável: uma âncora por estrutura (`guia.html#array`, `#pilha`, `#fila`, `#lista`, `#arvore`).
- Manter o sistema visual: mesma Landing editorial, sem herdar o estilo âmbar do guia antigo.
- Continuar estático e sem dependências de runtime.

## Não-objetivos

- Novos exemplos, estruturas ou mudanças no interpretador/visualizador.
- Visualizador interativo dentro do Guia, trechos de código executáveis ou playground.
- Backend, CMS, busca, internacionalização ou geração automática de páginas.
- Renomear rótulos do Visualizador (o Guia usa os rótulos que já existem no app).
- Mudar o Hero, a demonstração da Landing ou o diálogo "Como usar" do Visualizador.
- Reaproveitar o HTML/CSS do guia antigo (`guia/` removido em `664e06a`); ele serve só como referência de conteúdo.

## Anti-objetivos (seria falha se)

- O Guia esconder conteúdo atrás de animação de revelação ou depender de JS para mostrar a explicação ou os exemplos.
- Os exemplos do Guia divergirem de `js/examples.js` (nome, id ou estrutura errada).
- O Guia parecer um produto diferente da Landing (outra família de fonte, outro acento, cards genéricos etc.).
- Algum link de card da Landing ainda abrir direto o Visualizador depois da mudança, ou o `#linkGuia` do Visualizador continuar caindo em `index.html#estruturas`.

## Restrições

- HTML/CSS/JS puro (IIFEs, `window.DSV` no runtime); sem dependências novas.
- Sites estáticos gerados pelo Vite com múltiplas entradas: `vite.config.mjs` hoje declara só `index.html` e `visualizador.html`.
- CSP do `vercel.json` não permite script inline (`script-src 'self'`).
- Tudo em português; `lang="pt-BR"`; um único `<h1>` por página; metadados `title`/`description`/OG; skip link; axe sem violações críticas/sérias; 360px sem rolagem horizontal; `prefers-reduced-motion` respeitado.
- Testes atuais que tocam o fluxo: `tests/run-content.js` (links, deep links, template), `tests/e2e/home.spec.js` (menu, âncoras do header), `tests/e2e/edviz.spec.js` (`#linkGuia`), `tests/e2e/a11y.spec.js` (axe).
- Nunca commitar/push: entrega na branch ativa do usuário.

## Caminhos considerados

- **A — Página única `guia.html` (escolhida).** Uma terceira superfície com introdução, índice "Nesta página" e 5 seções ancoradas. Vira documentação de verdade, linkável por estrutura, mantém a Landing enxuta e cria o passo "entender antes de rodar". Custa uma superfície nova, `css` próprio, entrada no build e atualização de links/testes.
- **B — Guia em 6 páginas (índice + uma por estrutura).** Como o guia antigo, refeito no visual atual. Ganha profundidade por página, mas são 6 páginas para manter, mais duplicação de header/rodapé e mais do que "simples e fácil" pede nesta iteração.
- **C — Nova seção dentro da Landing (`#estruturas` expandido).** Não cria superfície nova, mas mistura marketing com documentação, alonga a página e dificulta linkar uma estrutura como referência.

Escolha do usuário: **A**.

## Decisões (o como)

### Fluxo e navegação

- **Landing (`index.html`):**
  - O item "Estruturas" do menu (desktop e móvel) passa a se chamar **"Guia"** e aponta para `guia.html`; "Como funciona" e "Sala de aula" continuam âncoras da Landing. O botão "Abrir o Visualizador" permanece direto.
  - Os **5 cartões** de `#estruturas` passam a apontar para `guia.html#<estrutura>` (`#array`, `#pilha`, `#fila`, `#lista`, `#arvore`). O texto-guia da seção deixa de dizer que "cada bloco abre um exemplo" e passa a dizer que cada bloco abre a explicação no Guia, com todos os exemplos.
  - O link secundário do fecho **"Ver os 16 exemplos"** passa a apontar para `guia.html`.
  - No rodapé: o link "Exemplos" (`#estruturas`) da coluna Produto vira **"Guia de estruturas"** apontando para `guia.html` (um caminho só para a documentação e os 16 exemplos); os links de estrutura (`Pilha`, `Fila`, `Lista encadeada`, `Árvore binária`, `Array`) apontam para `guia.html#<estrutura>`; os links de exemplos em "Aprender" continuam diretos para `visualizador.html?exemplo=...`. No rodapé do próprio Guia, os mesmos links são resolvidos com `guia.html#...` / `index.html` conforme a página.
  - Hero ("Começar pela pilha"), CTA "Abrir o Visualizador" do fecho e links da demonstração continuam como estão.
- **Guia (`guia.html`):** mesmo header/rodapé da Landing; nav "Guia" (atual, `aria-current="page"`), "Como funciona" (`index.html#como-funciona`), "Sala de aula" (`index.html#sala`); botão "Abrir o Visualizador" no desktop e no menu móvel.
- **Visualizador (`visualizador.html` + `js/app.js`):**
  - `#linkGuia` estático → `guia.html`.
  - Mapa `GUIA` em `js/app.js` → `guia.html#array`, `#pilha`, `#fila`, `#lista`, `#arvore`; o fallback sem exemplo ativo → `guia.html`.
  - Rótulo continua "Guia de estruturas"; o título/aria continua contextual ("Guia: Pilha" etc.).

### Página `guia.html`

Estrutura, de cima para baixo:

```
[header fixo igual ao da Landing]
[main .site-wrap]
  [intro]  H1 "Guia de estruturas de dados"
           lead (2 linhas): o que é a página e como usar (ler → escolher exemplo)
           meta mono: "5 estruturas · 16 exemplos executáveis · em português"
           caixa "Como ler o guia": ordem fixa de cada seção
  [layout em 2 colunas no desktop]
    [artigo] 01 Array (#array, 1 exemplo)
             02 Pilha (#pilha, 2 exemplos · "comece aqui")
             03 Fila (#fila, 4 exemplos)
             04 Lista encadeada (#lista, 3 exemplos)
             05 Árvore binária (#arvore, 6 exemplos)
    [nav "Nesta página"]  links para as 5 âncoras; sticky no desktop;
                          em telas estreitas vira bloco inline no topo
[rodapé igual ao da Landing, com hrefs resolvidos para o Guia]
```

- Ordem das seções = ordem dos cartões da Landing (`01` Array … `05` Árvore binária); "comece aqui" fica na Pilha, como na Landing.
- Âncoras canônicas = valores de `estrutura` em `js/examples.js`: `array`, `pilha`, `fila`, `lista`, `arvore`.
- `scroll-padding-top: 72px` (já vem de `home.css`) garante que a seção pouse abaixo do header fixo.

### Conteúdo de cada seção

Ordem fixa em todas as estruturas:

1. **Cabeçalho da seção:** número mono (`01`…`05`), `<h2>` com o nome, metadados em mono (`N exemplos · característica`), tag "comece aqui" na Pilha.
2. **O que é** — 1–2 parágrafos em linguagem simples, com analogia do dia a dia (ex.: pilha de pratos, fila do banco, vagões de trem, armários numerados).
3. **Como funciona** — invariante/regra e operações principais no vocabulário da matéria (`push`/`pop`, `enfileirar`/`desenfileirar`, `proximo`/`next`, etc.), com uma menção curta de custo em linguagem direta (`ler por índice é O(1); inserir no meio desloca os vizinhos`). Explicar a variante que o Visualizador desenha:
   - Array: array comum por índice + "tamanho manual" (`#items` × `#tamanho`);
   - Pilha: array e classe encapsulada;
   - Fila: array (`push`/`shift`), classe, campos privados e a fila com índices (janela viva `[#inicio, #fim)`);
   - Lista: simplesmente encadeada e duplamente encadeada (`PREV`);
   - Árvore: BST (regra menor→esquerda/maior→direita) e árvore binária simples (inserção por nível), percursos e remoção.
4. **Como ler no desenho** — os rótulos, símbolos e cores **reais do Visualizador** (fonte: `js/views.js` e ajuda do app): `← topo` e `base`; `FRONT`/`REAR`; `HEAD`/`TAIL`; regiões `VALUE` e `NEXT` (e `PREV` na dupla); terminador `∅`; nó ativo em azul forte e visitados em azul suave; vaga de inserção pontilhada; nó criado "fora da lista" tracejado; células fora do tamanho lógico tracejadas; buraco do `delete`; índices fixos. **Não** usar os rótulos traduzidos das ilustrações da Landing (`FRENTE`, `INÍCIO`, `VALOR`) como se fossem do app.
5. **Erros comuns** — 2–3 bullets curtos e concretos por estrutura.
6. **Exemplos (N)** — lista completa dos exemplos da estrutura, na ordem de `js/examples.js`. Cada item é um `<a href="visualizador.html?exemplo=<id>">` com nome exato do exemplo, uma frase "o que observar" e meta mono (`<id>.js` ou similar) com affordance "Abrir no Visualizador". Sem `&passo=` nesta iteração (o app já abre em prévia com conteúdo).

Cada seção pode ter uma ilustração estática decorativa (`aria-hidden="true"`), em SVG inline, no vocabulário visual dos cartões do índice da Landing (placa escura, Ocean, rótulos mono) — nunca a única fonte da informação.

### Conteúdo: cobertura obrigatória dos 16 exemplos

| Seção | Âncora | Exemplos (ordem de `js/examples.js`) |
|---|---|---|
| Array | `#array` | `meu-array` |
| Pilha | `#pilha` | `pilha-array`, `pilha-classe` |
| Fila | `#fila` | `fila-array`, `fila-classe`, `fila-privada`, `fila-indices` |
| Lista encadeada | `#lista` | `lista-encadeada`, `lista-simples`, `lista-dupla` |
| Árvore binária | `#arvore` | `arvore-em-ordem`, `arvore-busca`, `arvore-bst`, `arvore-bst-remocao`, `arvore-simples`, `arvore-simples-remocao` |

A lista é HTML estático (legível sem JS). `js/examples.js` continua sendo a fonte da verdade; um teste de conteúdo garante que todo exemplo do núcleo aparece **exatamente uma vez** no Guia, dentro da seção da sua `estrutura`, e que a contagem de cada seção bate com `DSV.EXAMPLES`.

### Design (design system)

- Superfície de **leitura/documentação** no mesmo sistema da Landing: canvas `#09090D`, texto `primary/secondary/muted`, hairlines `#1E1E29/#292936`, Ocean `#35B8C8` só em ação, foco, seleção e link ativo (Regra do Um Sinal). Sem âmbar, sem One Dark fora de escopo, sem gradiente/glow/sombra decorativa.
- Tipografia: Geist Sans para títulos e prosa (`body-read` 18px/1.6, coluna de leitura ~720px); Geist Mono para números de seção, metadados, código inline e rótulos do desenho; piso funcional de 11px.
- Composição: `site-wrap` (até 1216px) com coluna de artigo + `Nesta página` sticky à direita no desktop; uma coluna em telas menores. Seções separadas por hairline e respiro generoso; nada de grade de cards genérica.
- Header/rodapé: mesmo CSS e mesmas classes da Landing (`home.css`), com o **markup copiado** para `guia.html` — o projeto é um MPA estático, sem includes nem plugin de build, e já não tem fonte única de header/rodapé entre páginas. Ajustar o necessário nos links (`href`/`aria-current`) e no rodapé. O Guia carrega `fonts.css`, `tokens.css`, `home.css` e um `css/guia.css` enxuto só com os estilos de documentação (prefixo `guia-`, body `.site.guia-page`). Não alterar `css/home.css` nem `css/tokens.css`; sem injeção de header/rodapé via JS.
- Sem animações de revelação no Guia: o conteúdo aparece imediato (documentação não pode depender de scroll/JS). Transições apenas de estado (hover/foco, 140ms) e o estado `.is-scrolled` do header.
- Ilustrações: SVG inline no vocabulário dos cartões da Landing (classes `ea-*` de `home.css` ou variante `guia-*` no mesmo tom), `aria-hidden="true"`; nenhum raster novo.

### Arquivos e build

Novos:

- `guia.html` — página estática (na raiz, junto de `index.html` e `visualizador.html`), com o markup do header/rodapé copiado da Landing e os links ajustados.
- `css/guia.css` — estilos de documentação do Guia.
- `js/guia.js` — só melhorias progressivas: estado `.is-scrolled` do header (mesma histerese 8px/4px da Landing) e destaque da seção atual no "Nesta página" (IntersectionObserver, opcional). Sem dependência de `DSV`/interpretador; sem JS a página continua completa.
- `tests/e2e/guia.spec.js` — e2e do Guia.
- `docs/superpowers/specs/2026-12-22-guia-estruturas-design.md` — este documento.

Alterados:

- `index.html` — nav "Guia", cartões → `guia.html#<estrutura>`, texto-guia do índice, link "Ver os 16 exemplos", links do rodapé.
- `visualizador.html` — `#linkGuia` estático → `guia.html`.
- `js/app.js` — mapa `GUIA` e fallback → `guia.html` (+ âncora por estrutura).
- `vite.config.mjs` — adicionar `guia.html` às entradas do build.
- `tests/run-content.js` — incluir `guia.html` em `paginas()`; trocar o mapa `PAGINAS` para checar as âncoras do Guia; novo teste de cobertura dos 16 exemplos por seção/contagem.
- `tests/e2e/home.spec.js` — expectativas de nav/menu (item "Guia") e novo teste de que os cartões abrem `guia.html#<estrutura>`; ajustar o teste de rolagem do header para uma âncora que permaneça (`#como-funciona` ou `#sala`).
- `tests/e2e/edviz.spec.js` — `#linkGuia` inicial → `guia.html`; link contextual por estrutura → `guia.html#<estrutura>`.
- `tests/e2e/a11y.spec.js` (se fizer sentido juntar) ou cobertura no `guia.spec.js` — axe, teclado, reduced motion e 360px.
- `DESIGN.md` — registrar o Guia como terceira superfície (leitura/documentação no sistema da Landing), regras de layout e notas de implementação.
- `README.md` — fluxo Landing → Guia → Visualizador, arquivos novos, o que a página contém.
- `PRODUCT.md` — capacidade confirmada do Guia nas superfícies/capacidades.

Sem alterações em `js/examples.js`, `js/interpreter.js`, `js/views.js`, `js/parser.js`, `js/tokenizer.js`, `js/anim.js`, `css/tokens.css`, `css/home.css`, `css/visualizador.css`, `vercel.json`.

### Acessibilidade

- Um `<h1>` (a página), `<h2>` por estrutura, `<h3>` para os blocos internos; âncoras com `scroll-padding-top: 72px`.
- Skip link "Ir para o conteúdo"; nav "Nesta página" com `aria-label`; link atual do índice com `aria-current="location"` quando JS atualizar.
- Foco visível de 2px Ocean com offset; nenhuma informação só por cor (o texto de "Como ler no desenho" nomeia os rótulos e explica as cores).
- Sem conteúdo oculto por padrão; `prefers-reduced-motion` remove transições/anchor smooth se houver.
- 360px sem rolagem horizontal; axe sem violações críticas/sérias.

### Testes e verificação

- `npm test`: conteúdo (links internos, `?exemplo=` existente, template, cobertura dos 16 exemplos, âncoras) + núcleo + UI simulada.
- `npm run build`: `dist/` inclui `guia.html` e assets; sem script inline (CSP).
- `npm run test:e2e` (Chromium + Firefox), novo `guia.spec.js`:
  - Landing: cartão de cada estrutura abre `guia.html#<estrutura>` com a seção visível abaixo do header; nav "Guia" abre o Guia.
  - Guia: contém as 5 seções e os 16 links de exemplo; clicar em um exemplo abre o Visualizador com `#exampleSelect` no exemplo certo; âncoras do "Nesta página" funcionam.
  - Visualizador: `?exemplo=pilha-array` → `#linkGuia` com `guia.html#pilha`; sem exemplo → `guia.html`.
  - 360px sem rolagem horizontal; axe sem violações críticas/sérias; reduced motion.
- Verificação manual: conferir se os rótulos citados em "Como ler no desenho" aparecem de fato no Visualizador e se cada linha "o que observar" descreve algo real do exemplo.

## O que fica para o builder

- Redigir a prosa final das 5 seções (o que é, como funciona, como ler no desenho, erros comuns) no tom didático do produto, curta e simples.
- Escrever as 16 linhas "o que observar" a partir do comportamento real de cada exemplo em `js/examples.js`/trace.
- Desenhar/adaptar as ilustrações SVG decorativas de cada seção no vocabulário dos cartões da Landing.
- Fechar medidas responsivas e detalhes visuais do `css/guia.css` dentro dos tokens existentes.
- Implementar `js/guia.js` (header `.is-scrolled` + destaque do índice) como melhoria progressiva.
- Atualizar links, testes e documentos listados acima e rodar `npm test`, `npm run build` e `npm run test:e2e` confirmando exit code 0.
