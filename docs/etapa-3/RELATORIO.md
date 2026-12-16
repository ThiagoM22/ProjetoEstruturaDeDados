# ED Viz — Etapa 3: Redesign da Landing Page

**Data:** 10/11/2026  
**Branch:** `redesign/etapa-1-baseline`  
**Escopo:** `index.html` e `css/landing.css`  
**Status:** concluída; Guia e Visualizador permanecem intocados.

---

## 1. Resumo

A Landing foi a primeira página de produto a receber a identidade Ocean + Geist. A estrutura, o conteúdo, as animações, os links e as funcionalidades foram preservados; a evolução foi visual.

Principais resultados:

- Geist Sans e Geist Mono aplicados à Landing por meio da infraestrutura local da Etapa 2.
- Âmbar substituído por Ocean Teal `#35B8C8` e neutros `--ds-*`.
- Hero editorial com título maior, subtítulo mais legível e CTAs na nova hierarquia.
- Palco de demonstração preservado, agora plano, com hairlines e estados ativos em Ocean.
- “Como funciona” com numeração mono, hairlines e sem cards.
- Bento com superfícies planas, raio de 8px, ilustrações preservadas e Ocean só nos elementos ativos.
- Fecho e rodapé alinhados à mesma linguagem.
- Zero overflow horizontal em 1440, 1024, 768, 390 e 320.
- Guia e Visualizador com screenshots **idênticos ao baseline** por SHA-256.

---

## 2. Estado do Git e risco de mistura

Antes da implementação:

- Branch: `redesign/etapa-1-baseline`.
- Working tree com 39 entradas (29 modificadas + 10 não rastreadas), incluindo as Etapas 1 e 2.
- Nenhum reset, checkout destrutivo, clean, stash, troca de branch ou commit foi executado.

Nesta etapa, foram alterados apenas:

```text
index.html
css/landing.css
```

Foram apenas **reutilizados**:

```text
css/fonts.css
fonts/Geist-Variable.woff2
fonts/GeistMono-Variable.woff2
```

Não foram modificados:

- `css/tokens.css`
- `css/styles.css`
- `css/conteudo.css`
- `css/uikit.css`
- `visualizador.html`
- `uikit.html`
- Arquivos JavaScript
- Testes
- Dependências

O novo material de relatório está em `docs/etapa-3/`.

---

## 3. Diagnóstico e decisões

### 3.1 O que já funcionava

- Composição editorial do hero: título à esquerda, texto e CTA à direita.
- Palco animado real da BST, com código, desenho e explicação.
- Sequência “Como funciona” em três passos.
- Bento assimétrico 7/5 + 4/4/4 com ilustrações próprias.
- Hierarquia de seções e rodapé.
- Conteúdo didático e links preservados.

### 3.2 O que foi refinado

| Área | Antes | Depois |
|---|---|---|
| Tipografia | Segoe UI / JetBrains Mono | Geist Sans / Geist Mono locais |
| Acento | Âmbar `#f0aa68` | Ocean Teal `#35B8C8` |
| Hero | Título 66px, kicker acima do H1 | Título 70px, 3 linhas, label técnica no aside |
| CTA primário | Gradiente âmbar + sombra quente | Ocean plano, texto escuro, sem sombra |
| CTA secundário | Borda permanente | Fundo neutro sutil, sem borda |
| Palco | Sombra longa, bloom quente | Superfície plana, hairline, sem sombra |
| Como funciona | Marcadores com glow | Números mono, hairlines, primeiro fio Ocean |
| Bento | Borda + gradiente + hover tonal | Superfície plana, raio 8px, sem glow |
| Fecho | Bloom âmbar | Wash Ocean mínimo |
| Rodapé | Fundo solto | Superfície contínua com hairline |

### 3.3 Estrutura preservada

- O HTML das seções, cards, links e SVGs foi mantido.
- A demonstração animada continua usando `home.js` sem alteração.
- O eyebrow do hero foi movido para o aside; o conteúdo permaneceu.
- O eyebrow do fecho foi movido para depois do H2; o conteúdo permaneceu.
- Nenhum card, estrutura ou link foi removido.

---

## 4. Decisões visuais aplicadas

### 4.1 Tipografia

- `body.landing`: Geist Sans.
- Títulos, navegação, corpo e botões: Geist Sans.
- Código, índices, passos, metadados e labels: Geist Mono.
- Título do hero: `clamp(44px, 4.86vw, 70px)`, 3 linhas em 1440, 1024, 768 e 390.
- Labels funcionais elevados para **11px**; a única exceção são rótulos internos de ilustrações SVG (8,5–9px) e código (10px).

### 4.2 Cor

- Ocean Teal apenas em: CTA primário, link do hero, palavra “código rodar.”, foco, estados ativos do palco, primeiro passo, links de card e nós ativos do bento.
- Superfícies: `--ds-bg-canvas`, `--ds-bg-surface`, `--ds-bg-raised`.
- Texto: `--ds-text-primary`, `--ds-text-secondary`, `--ds-text-muted`.
- Nenhuma segunda cor de identidade.
- Cores de sintaxe do código permanecem restritas ao contexto de código.

### 4.3 Hero

- Título em três linhas, com a última em Ocean.
- Lead com 46ch e 17px/1.65.
- Eyebrow técnico abaixo do título, no aside.
- CTA primário Ocean e secundário neutro.
- Meta com hairline e labels mono.
- Grid de 24/120px mantido como textura técnica, em opacidade baixa.
- Única luz ambiente: wash Ocean muito discreto no topo.

### 4.4 Palco

- Fundo `--ds-bg-surface`, borda `--ds-border`, raio 10px, sem sombra.
- Chrome em `--ds-bg-raised`; código em `--ds-bg-code`; canvas em `--ds-bg-canvas`.
- Divisória vertical de 1px.
- Linha atual em `--ds-accent-wash` com barra Ocean de 2px.
- Arestas percorridas e nós ativos em Ocean.
- Código, árvore, explicação e contagem preservados.

### 4.5 Como funciona

- Grid de três colunas com hairlines.
- Números `01/02/03` em Geist Mono.
- Primeiro passo com fio superior Ocean.
- Mini-editor, transporte e mini-árvore preservados.
- Sem cards, sem sombras e sem glows.

### 4.6 Bento

- Cards com uma hairline de superfície, raio 8px, sem gradiente e sem sombra.
- Hover apenas tonal (fundo/borda), sem deslocamento.
- Índice e metadados em Geist Mono 11px.
- Flags sem caixa/borda, com ponto discreto.
- Ilustrações preservadas.
- Ocean nos elementos ativos: nó 70/80 da árvore, topo da pilha, célula C da lista, célula 40 do array.

### 4.7 Fecho e rodapé

- CTA final Ocean plano.
- H2 com 38px máx., eyebrow técnico abaixo.
- Wash Ocean mínimo no fecho.
- Rodapé em superfície contínua, tipografia Geist, links neutros.
- Nenhum glow ou sombra decorativa.

---

## 5. Arquivos

### 5.1 Modificados

| Arquivo | Mudança |
|---|---|
| `index.html` | `theme-color` para `#09090D`, preload de Geist, link de `fonts.css`, reposicionamento dos eyebrows |
| `css/landing.css` | Nova linguagem Ocean/Geist, superfícies planas, botões, palco, flow, bento, fecho e rodapé |

### 5.2 Reutilizados sem alteração

- `css/fonts.css`
- `fonts/Geist-Variable.woff2`
- `fonts/GeistMono-Variable.woff2`
- `css/tokens.css` (somente leitura/consumo)

### 5.3 Não modificados

- `css/styles.css`
- `css/conteudo.css`
- `css/uikit.css`
- `visualizador.html`
- `uikit.html`
- `js/*.js`
- `tests/*`

---

## 6. Responsividade

| Largura | Overflow | Resultado |
|---:|---:|---|
| 1440 | 0px | Hero em 3 linhas, layout completo |
| 1024 | 0px | Hero em 3 linhas; palco lado a lado |
| 768 | 0px | Hero empilhado; cards em coluna |
| 390 | 0px | Hero em 3 linhas; CTAs full width |
| 320 | 0px | Título em 4 linhas; nav horizontal rolável |

- Até 900px o hero e o “Como funciona” empilham.
- Até 860px o header vira duas linhas.
- Até 760px o código do palco é ocultado e o canvas ocupa a largura.
- Até 560px CTAs ficam full width e os cards reduzem a altura da arte.
- Até 380px a navegação horizontal vira scroll interno, evitando overflow de página.
- `prefers-reduced-motion` continua respeitado.

---

## 7. Validação

### 7.1 Build

```text
npm run build
✓ 28 modules transformed
✓ built in 375ms
```

Saídas relevantes:

```text
dist/assets/Geist-Variable-*.woff2       69.48 kB
dist/assets/GeistMono-Variable-*.woff2   71.21 kB
dist/assets/index-*.css                  26.37 kB (5.45 kB gzip)
```

Sem erros ou warnings de compilação.

### 7.2 Testes unitários/UI/conteúdo

```text
npm test
214 testes de núcleo     → 0 falhas
 90 testes de UI         → 0 falhas
  9 testes de conteúdo   → 0 falhas
313 verificações          → 0 falhas
```

### 7.3 Testes E2E

```text
npm run test:e2e
108 testes
107 passaram
  1 skipped (memória, exclusivo do Chromium)
  0 falharam
2,8 minutos
```

Inclui axe sem violações críticas/sérias na home e no guia, navegação por teclado, reduced motion, 360px sem rolagem horizontal e CSP sem script inline.

### 7.4 Console e fontes

- `document.fonts.status = "loaded"`.
- Geist e Geist Mono: checks `true` inclusive em 600/500.
- Dois requests `200` com `Content-Type: font/woff2`.
- Nenhuma requisição externa.
- Nenhum erro de console ou de página em todas as capturas.
- CSP `font-src 'self'` respeitado.

### 7.5 Contraste

| Par | Razão |
|---|---:|
| Texto principal sobre canvas | 15,93:1 |
| Texto secundário sobre canvas | 11,41:1 |
| Texto muted sobre canvas | 6,82:1 |
| Ocean 400 sobre canvas | 8,37:1 |
| Texto do CTA primário | 8,37:1 |
| Texto do CTA secundário | 15,06:1 |
| Muted sobre superfície | 6,65:1 |

### 7.6 Teclado

- Nav, CTA primário e card focado com `2px solid rgb(101, 212, 223)` e offset de 2px.
- O card recebe o anel; o link interno não duplica a caixa.
- Nenhum foco removido.

### 7.7 Regressão das outras páginas

| Página | Resultado |
|---|---|
| Guia | SHA-256 idêntico ao baseline |
| Visualizador | SHA-256 idêntico ao baseline |

```text
Guia:          5903E80F...C230C4C
Visualizador:  59D73F4F...25E1AB02
```

### 7.8 Detector de design

Foram encontrados 33 itens (14 warnings, 19 advisories), sem `undersized-ui-text` após elevar os labels funcionais para 11px. A maior parte é esperada:

- `design-system-color` / `font` / `radius`: o `DESIGN.md` ainda descreve a identidade âmbar/Segoe; esta etapa não podia alterar a documentação global.
- `overused-font`: Geist é uma decisão aprovada do brief.
- `codex-grid-background`: a malha é parte da linguagem técnica do produto.
- `cramped-padding`: painéis técnicos edge-to-edge (`stage-code`, mini-editor, card-art, flow-step, closing) são intencionais; não há texto cortado.
- Rótulos de 8,5–9px restantes pertencem às ilustrações SVG, não à UI.

O JSON do detector está em `docs/etapa-3/detect-final.json`.

---

## 8. Capturas antes/depois

### 8.1 Comparações

- [`comparacao-1440.png`](comparacao-1440.png) — esquerda: baseline âmbar; direita: novo Ocean/Geist.
- [`comparacao-390.png`](comparacao-390.png) — comparação mobile.

![Comparação 1440](comparacao-1440.png)

![Comparação 390](comparacao-390.png)

### 8.2 Landing atualizada

| Arquivo | Conteúdo |
|---|---|
| [`landing-1440.png`](landing-1440.png) | Hero e início do palco |
| [`landing-1440-full.png`](landing-1440-full.png) | Página completa em 1440 |
| [`landing-1440-como.png`](landing-1440-como.png) | Como funciona |
| [`landing-1440-estruturas.png`](landing-1440-estruturas.png) | Bento de estruturas |
| [`landing-1440-fecho.png`](landing-1440-fecho.png) | Fecho e CTA |
| [`landing-1024.png`](landing-1024.png) | Página completa em 1024 |
| [`landing-768.png`](landing-768.png) | Página completa em 768 |
| [`landing-390-viewport.png`](landing-390-viewport.png) | Hero mobile |
| [`landing-390.png`](landing-390.png) | Página completa em 390 |
| [`landing-390-como.png`](landing-390-como.png) | Como funciona mobile |
| [`landing-390-estruturas.png`](landing-390-estruturas.png) | Bento mobile |
| [`landing-390-fecho.png`](landing-390-fecho.png) | Fecho mobile |
| [`landing-390-footer.png`](landing-390-footer.png) | Rodapé mobile |
| [`landing-320.png`](landing-320.png) | Recorte extra de 320 |

### 8.3 Regressão

- [`regression-guia-1440.png`](regression-guia-1440.png)
- [`regression-visualizador-1440.png`](regression-visualizador-1440.png)

---

## 9. Problemas encontrados

1. **`DESIGN.md` ainda descreve âmbar/Segoe/raios antigos.** O código da Landing já usa Ocean/Geist; a documentação global precisa ser atualizada em uma etapa de documentação.
2. **Detector com 14 warnings.** Quase todos são dívida da documentação antiga, Geist explicitamente exigido, labels internos de SVG e painéis técnicos edge-to-edge. Não há texto funcional abaixo de 11px na UI.
3. **320px exige nav com scroll horizontal.** Foi adicionado um breakpoint em 380px para evitar overflow de página; 390px é o piso mobile validado e está limpo.
4. **Sem teste visual automatizado.** A comparação foi feita por screenshots e SHA-256, mas a suíte Playwright ainda não tem snapshots de página.
5. **Nenhum problema funcional encontrado.** A animação do palco, links, cards e navegação seguem operando.

---

## 10. Pendências e recomendações

- Atualizar `DESIGN.md` e `README.md` para a identidade Ocean/Geist na etapa de documentação.
- Adicionar screenshots de regressão ao Playwright para Landing, Guia e Visualizador.
- Antes de migrar o Guia, decidir se o mesmo tratamento de labels de 11px será aplicado à prosa.
- Antes de migrar o Visualizador, tratar a troca global de fonte e as métricas do editor (`LINE_HEIGHT`, `PAD_TOP`, `CODE_PAD_LEFT`, `codeFit`).
- Avaliar se 320px deve entrar no suporte oficial; hoje há scroll horizontal interno na navegação, sem overflow da página.

---

## 11. Critérios de conclusão

| Critério | Status |
|---|---|
| Landing alinhada ao UI Kit | ✅ |
| Geist local funcionando | ✅ |
| Ocean Teal como acento principal | ✅ |
| Estrutura e conteúdo preservados | ✅ |
| Demonstração animada preservada | ✅ |
| Sem overflow em 1440/1024/768/390 | ✅ |
| Sem overflow em 320 | ✅ (nav com scroll interno) |
| Console limpo | ✅ |
| Build | ✅ |
| Testes unitários/UI/conteúdo | ✅ 313 |
| Testes E2E | ✅ 107 passaram, 1 skip |
| Guia e Visualizador intocados | ✅ SHA-256 idêntico |
| Tokens globais alterados | ❌ nenhum |
| UI Kit alterado | ❌ nenhum |
| Commits/branch swap | ❌ nenhum |

---

**Aguardando avaliação e aprovação da Etapa 3.**  
Não avancei para o Guia nem para o Visualizador.

### Anexos

- [`summary.json`](summary.json)
- [`validation.json`](validation.json)
- [`detect-final.json`](detect-final.json)
- [`logs/build.log`](logs/build.log)
- [`logs/unit-tests.log`](logs/unit-tests.log)
- [`logs/e2e.log`](logs/e2e.log)
