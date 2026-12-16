# ED Viz — Etapa 1: Preparação e Baseline Visual

**Data:** 10/11/2026  
**Branch:** `redesign/etapa-1-baseline`  
**Commit base:** `b97545f` — Separa a ferramenta da home e publica o guia de estruturas  
**Ambiente:** Windows, Node `v24.16.0`, npm `11.13.0`, Playwright `1.64.0`  
**Status:** etapa concluída sem alteração visual ou funcional.

---

## 1. Preparação do ambiente

### 1.1 Estado do Git antes da etapa

| Item | Estado |
|---|---|
| Branch anterior | `landing-v2` |
| HEAD | `b97545f` |
| Arquivos modificados não commitados | 29 |
| Arquivos não rastreados pré-existentes | 6 (`css/landing.css`, `css/uikit.css`, `docs/design-references/`, `js/uikit.js`, `tests/e2e/uikit.spec.js`, `uikit.html`) |
| Commits realizados nesta etapa | Nenhum |
| Alterações descartadas | Nenhuma |

O working tree já estava sujo antes desta etapa. Nada foi descartado, sobrescrito ou commitado. A branch `redesign/etapa-1-baseline` foi criada a partir de `landing-v2`, preservando todo o trabalho existente.

### 1.2 O que foi adicionado nesta etapa

Somente artefatos de baseline, fora do código do produto:

```text
docs/baseline/
├── 01-landing-1440.png
├── 02-guia-index-1440.png
├── 03-guia-array-1440.png
├── 04-visualizador-inicial-1440.png
├── 05-visualizador-vazio-1440.png
├── 06-visualizador-preenchido-1440.png
├── 07-visualizador-executando-1440.png
├── 08-visualizador-codigo-1440.png
├── 09-visualizador-inspetor-1440.png
├── 10-visualizador-historico-1440.png
├── 11-uikit-1440.png
├── 12-visualizador-1024-codigo.png
├── 13-landing-390.png
├── 14-guia-index-390.png
├── 15-visualizador-390.png
├── 16-visualizador-codigo-390.png
├── summary.json
├── logs/
│   ├── build.log
│   ├── unit-tests.log
│   └── e2e.log
└── RELATORIO.md
```

Nenhum CSS, HTML, JavaScript, token ou dependência foi alterado. O `dist/` foi regenerado pelo build e é ignorado pelo Git.

---

## 2. Estado atual do projeto

O ED Viz é uma aplicação estática multipágina, sem framework de UI e sem biblioteca de componentes. O Vite apenas monta o build MPA.

| Superfície | Entrada | Folha de estilo | Papel |
|---|---|---|---|
| Landing | `index.html` | `css/landing.css` | Persuade: hero, palco animado, cards, fecho |
| Guia | `guia/*.html` | `css/conteudo.css` | Read: prosa, listas, tabelas, diagramas |
| Visualizador | `visualizador.html` | `css/styles.css` | Operate: editor, canvas, dock, inspetor |
| UI Kit interno | `uikit.html` | `css/uikit.css` | Referência de design system, `noindex` |
| Tokens | — | `css/tokens.css` | Variáveis compartilhadas por todas as páginas |

**Dashboard:** não existe no fluxo atual. O percurso é Home → Guia → Visualizador. Não há rota, página ou componente de dashboard para capturar.

### 2.1 Números do projeto

| Métrica | Valor |
|---|---:|
| Páginas HTML | 9 (8 de produto + UI Kit) |
| Folhas CSS | 5 |
| Linhas de CSS | ~10.060 |
| Tokens CSS | ~270 linhas em `tokens.css` |
| Classes geradas por JS | 58 em `views.js` + 32 em `app.js` |
| Dependências de runtime | Nenhuma |
| Bootstrap | Não utilizado |

### 2.2 Estrutura de estilos

```text
tokens.css
├── landing.css   → index.html
├── conteudo.css  → guia/*.html
├── styles.css    → visualizador.html
└── uikit.css     → uikit.html (interno)
```

Não há `components.css` compartilhado. Cada página carrega `tokens.css` + uma folha específica. Isso isola as superfícies, mas gera duplicação entre home e guia.

---

## 3. Estrutura visual existente

### 3.1 Landing

- Tema escuro grafite, acento âmbar, hero editorial com título grande e CTA preenchido.
- Palco de produto emoldurado, com chrome de aplicativo, código e árvore BST em movimento.
- Seção “Como funciona” em três passos.
- Bento de 5 cards de estruturas, com miniaturas desenhadas.
- Fecho com CTA e rodapé editorial.
- Uso de bloom ambiente, malha técnica, sombras quentes e gradientes no CTA.

### 3.2 Guia

- Cabeçalho sticky, breadcrumb, título editorial e metadados.
- Lista de estruturas em linhas com hairline, índice mono, descrição e seta.
- Artigo com prosa, tabela de custo, diagrama, caixa de erros comuns e chamada para o visualizador.
- Sem cards de dashboard; a linguagem já é próxima de “editorial”.

### 3.3 Visualizador

- Layout canvas-first: o desenho ocupa o workspace; Código e Inspetor são gavetas.
- Barra superior com marca, seletor de estrutura, Executar, Depurar, Código, Inspetor e Como usar.
- Palco com título da estrutura, contagem, estado de execução e cluster de câmera.
- Editor com gutter, syntax highlighting, linha atual e hover de variável.
- Dock inferior com explicação do passo, transporte, timeline e histórico.
- Inspetor com quatro abas: Estrutura, Variáveis, Chamadas e Estado.
- Diálogo de ajuda nativo.
- Em telas ≤1199px, as gavetas passam a flutuar sobre o palco.

### 3.4 UI Kit

- Página interna `noindex`, não carregada pelo produto.
- Já usa os tokens `--ds-*` Ocean para cor.
- Ainda usa `--font-*` e `--radius-*` legados; portanto, não representa completamente a identidade final.
- Serve como sandbox de validação, não como componente drop-in.

---

## 4. Componentes compartilhados identificados

| Componente | Onde aparece | Situação |
|---|---|---|
| `site-header`, `site-brand`, `site-mark`, `site-nav` | Home + 6 páginas do guia | Markup duplicado e CSS duplicado entre `landing.css` e `conteudo.css` |
| `site-footer` | Home + guia | Duplicado, com variações de layout |
| `.btn` | Visualizador | Default/ghost, primary, small, debug, toggle |
| `.btn-site` | Home + guia | **Duas definições diferentes** para a mesma classe |
| `.uk-btn` | UI Kit | Primary, secondary, ghost, danger, sm/lg/icon |
| `.icon-btn`, `.tbtn`, `.zbtn`, `.dock-toggle` | Visualizador | Controles de chrome, transporte e câmera |
| `.card` | Home | Bento de estruturas; não existe no guia |
| `.rows` / `.row` | Guia | Lista editorial; não existe na home |
| `.panel`, `.viz-panel`, `.side-panel`, `.dock`, `.help-dialog` | Visualizador | Estrutura principal da ferramenta |
| `.select`, `.select-compact`, `.code-input` | Visualizador | Únicos inputs reais do produto |
| `.uk-input`, `.uk-select`, `.uk-menu`, `.uk-card`, `.uk-badge`, `.uk-alert`, `.uk-toast` | UI Kit | Demonstração; não usados no produto |
| Sprite de ícones `#i-*` | Visualizador | Ícones compartilhados dentro da página |
| SVG da marca | ~16 ocorrências em 9 páginas | Repetido inline; qualquer mudança de marca exige edição em vários HTMLs |

### 4.1 O que não precisa ser reconstruído

- O layout canvas-first.
- O editor com highlight.
- O dock/transporte/timeline.
- O inspetor em abas.
- O diálogo de ajuda.
- As listas editoriais do guia.
- O palco e os cards do bento.
- O `<select>` nativo temático.

---

## 5. Tokens e estilos já implementados

### 5.1 Dois sistemas convivendo

`css/tokens.css` contém:

1. **Sistema legado âmbar**: `--bg-*`, `--text-*`, `--accent-*`, `--viz-*`, `--radius-*`, `--font-*`.
2. **Design System Ocean**: `--neutral-*`, `--ocean-*`, `--ds-*`.

A camada `--ds-*` cobre cor e alguns tamanhos de texto, mas **não cobre fontes, raios nem spacing**. O UI Kit usa os tokens legados para tipografia e raio.

### 5.2 Decisão de identidade confirmada

- **Ocean Teal `#35B8C8` (Ocean 400)** é a cor de identidade.
- O ramp existente `--ocean-*` já corresponde a esse teal.
- As referências visuais com azul/indigo servem para hierarquia, composição e tratamento de superfícies; não substituem o Ocean Teal definido.

### 5.3 Tipografia atual

- UI/display: `Segoe UI Variable Text/Display`, `Segoe UI`, `system-ui`.
- Mono: `JetBrains Mono`, `Cascadia Code`, `Consolas`, `Fira Code`.
- Não há `@font-face`, preload ou Geist no projeto.
- O CSP de produção permite apenas `font-src 'self'`, então Geist precisará ser self-hosted.

### 5.4 Botões atuais

- `.btn` no visualizador: default/ghost, `.primary`, `.small`, `.debug.active`, `.toggle.active`.
- `.btn-site` na home/guia: default com borda permanente e `.primary` com preenchimento âmbar; a definição do guia tem gradiente e sombra, a da home é mais simples.
- `.uk-btn` no UI Kit: primary Ocean, secondary com borda permanente, ghost, danger.
- Não existe uma classe `.btn-secondary` no produto.

### 5.5 Raio e espaçamento

- `--radius-xs: 3px`, `--radius-sm: 5px`, `--radius-md: 7px`, `--radius-lg: 10px`, `--radius-xl: 12px`.
- `--sp-1` a `--sp-8`: 4, 8, 12, 16, 24, 32, 48, 64px.
- O padrão desejado de 6–8px ainda não está aplicado aos botões/selects.

### 5.6 Estilos globais

- `* { box-sizing: border-box; }` em todas as folhas.
- `color-scheme: dark` em landing, guia e UI Kit; **ausente no visualizador**.
- `::selection` com âmbar.
- Scrollbars finas com `--scrollbar-thumb`.
- Anéis de foco de 1px no produto e 2px no UI Kit.
- `prefers-reduced-motion` tratado nas quatro folhas.
- `theme-color` hardcoded como `#16181c` em 8 páginas; o UI Kit usa `#09090D`.

---

## 6. Problemas e inconsistências encontrados

| # | Problema | Evidência | Impacto |
|---|---|---|---|
| 1 | Não há Bootstrap | `package.json` e `package-lock.json` sem Bootstrap; nenhuma classe `btn-primary`, `form-control` ou `--bs-*` | A migração é de linguagem visual, não de framework |
| 2 | Duas fontes da verdade | `tokens.css` diz “fonte da verdade: este arquivo”; `styles.css` diz `DESIGN.md` | Cada etapa pode seguir uma referência diferente |
| 3 | Documentação desatualizada | `DESIGN.md` ainda descreve âmbar, Segoe e raios 3–12 | O código novo e a documentação vão divergir |
| 4 | Duplicação home × guia | 54 seletores compartilhados entre `landing.css` e `conteudo.css` | Alterar uma folha e esquecer a outra é o erro mais provável |
| 5 | `.btn-site` divergente | Home: fundo simples; guia: gradiente + sombra | Mesmo nome, aparência diferente |
| 6 | Cores hardcoded | 19 usos de `rgba(240,170,104,…)` e 3 `#c98d55` fora de `tokens.css` | Trocar `--accent` não remove o âmbar |
| 7 | Superfícies hardcoded | Header `rgba(22,24,28,.78)`, rodapé `rgba(18,20,24,.46)`, fade do editor `rgba(17,20,25,0)` | Não acompanham a troca de fundo |
| 8 | DS incompleto | `--ds-*` sem fontes/raios; UI Kit usa `--font-*` e `--radius-*` legados | “Aprovar o UI Kit” não aprova Geist nem 6–8px |
| 9 | Raio contraditório | `styles.css` diz “raio máximo 6px”, mas usa 10/12 | Documentação e código em desacordo |
| 10 | Secundário com borda | `.btn-site` default e `.uk-btn--secondary` têm borda permanente | Contraria a decisão de “fundo neutro sutil, sem borda” |
| 11 | Hierarquia de texto fraca | `#929baa` / `#8b94a3` / `#858f9e` são degraus muito próximos | Pouca diferenciação editorial |
| 12 | `color-scheme` ausente | Só o visualizador não declara `color-scheme: dark` | Selects/controles nativos podem variar |
| 13 | Foco inconsistente | 1px no produto, 2px no UI Kit | Sensação de sistema fragmentado |
| 14 | `theme-color` inconsistente | `#16181c` no produto, `#09090D` no UI Kit | Barra do navegador não acompanha o tema |
| 15 | UI Kit genérico | Camada de cards/alerts/badges/toasts é de kit dark SaaS | Não deve ser portada em bloco |
| 16 | Sem teste visual | Playwright cobre função/axe, mas não screenshot/cores | Regressão visual passa despercebida |

### 6.1 Observações do baseline

- **Gaveta de código em 1440:** ao abrir Código com a árvore BST no passo 120, o enquadramento anterior é preservado e parte da árvore fica fora do palco à direita. O usuário pode usar “Ajustar à tela”; não é uma falha funcional, mas é um comportamento a considerar no redesign.
- **Gaveta de código em 1024:** a gaveta flutua sobre o canvas; o desenho permanece centralizado no espaço total e parte dele fica atrás da gaveta.
- **Mobile 390:** o canvas aparece com as abas laterais CÓDIGO/INSPETOR; a gaveta de código ocupa quase toda a tela, como previsto.
- **Estado vazio:** a mensagem “A pilha está vazia neste passo.” é centralizada no palco, sem ícone ou card.
- **Execução:** o estado “EXECUTANDO” troca o play por pausa e mantém a timeline; não há dashboard.

---

## 7. Build e testes

### 7.1 Build

```text
npm run build
✓ 27 modules transformed
✓ built in 445ms
```

- Nenhum erro de compilação.
- Nenhum warning de build.
- Saídas principais:
  - `tokens.css` → 5,27 kB (1,96 kB gzip)
  - `index.css` → 24,33 kB (5,26 kB gzip)
  - `conteudo.css` → 32,71 kB (6,85 kB gzip)
  - `visualizador.css` → 54,74 kB (10,19 kB gzip)
  - `uikit.css` → 67,00 kB (11,93 kB gzip)
  - `visualizador.js` → 219,13 kB (64,17 kB gzip)
- `uikit.html` também entra no build, apesar de `noindex` e de não ser carregado pelo produto.

### 7.2 Testes automatizados

```text
npm test
214 testes de núcleo        → 0 falhas
 90 testes de UI            → 0 falhas
  9 testes de conteúdo      → 0 falhas
313 verificações             → 0 falhas
```

### 7.3 Testes E2E

```text
npm run test:e2e
108 testes
107 passaram
  1 skipped (teste de memória, exclusivo do Chromium)
  0 falharam
2,3 minutos
```

Cobertura relevante que passou:

- axe sem violações críticas/sérias no visualizador, home e guia.
- Execução, navegação de passos, debug, abas, persistência, histórico, inspetor.
- Layout em janela estreita (360px) sem rolagem horizontal na home/guia.
- UI Kit: modal, toast, switch, dropdown, select customizado e foco.
- CSP: build de produção sem script inline.
- “Sem erros de página durante uma execução”.

### 7.4 Console do navegador

As 16 capturas de baseline foram feitas no build de produção servido por `vite preview`, com listeners de `console` e `pageerror`.

```text
16 páginas/estados capturados
0 erros de console
0 erros de página
```

O resumo está em [`summary.json`](summary.json).

---

## 8. Capturas de tela do baseline

Todas as capturas usam `prefers-reduced-motion: reduce` para estabilizar animações. A home, portanto, registra o estado estático do palco, não um quadro específico da animação.

### 8.1 Desktop 1440×900

| Arquivo | Conteúdo |
|---|---|
| [`01-landing-1440.png`](01-landing-1440.png) | Home completa |
| [`02-guia-index-1440.png`](02-guia-index-1440.png) | Guia de estruturas |
| [`03-guia-array-1440.png`](03-guia-array-1440.png) | Artigo Array |
| [`04-visualizador-inicial-1440.png`](04-visualizador-inicial-1440.png) | Primeiro contato, prévia da pilha |
| [`05-visualizador-vazio-1440.png`](05-visualizador-vazio-1440.png) | Pilha vazia no passo 1 |
| [`06-visualizador-preenchido-1440.png`](06-visualizador-preenchido-1440.png) | Pilha preenchida, passo 5 |
| [`07-visualizador-executando-1440.png`](07-visualizador-executando-1440.png) | Reprodução ativa a partir do passo 5 |
| [`08-visualizador-codigo-1440.png`](08-visualizador-codigo-1440.png) | Gaveta de código, BST passo 120 |
| [`09-visualizador-inspetor-1440.png`](09-visualizador-inspetor-1440.png) | Inspetor de variáveis |
| [`10-visualizador-historico-1440.png`](10-visualizador-historico-1440.png) | Histórico/console |
| [`11-uikit-1440.png`](11-uikit-1440.png) | UI Kit interno completo |

### 8.2 Outros recortes

| Arquivo | Conteúdo |
|---|---|
| [`12-visualizador-1024-codigo.png`](12-visualizador-1024-codigo.png) | Visualizador 1024×768 com gaveta flutuante |
| [`13-landing-390.png`](13-landing-390.png) | Home em 390×844 |
| [`14-guia-index-390.png`](14-guia-index-390.png) | Guia em 390×844 |
| [`15-visualizador-390.png`](15-visualizador-390.png) | Visualizador em 390×844, canvas visível |
| [`16-visualizador-codigo-390.png`](16-visualizador-codigo-390.png) | Visualizador em 390×844 com código aberto |

### 8.3 Amostras

![Landing 1440](01-landing-1440.png)

![Guia 1440](02-guia-index-1440.png)

![Visualizador inicial 1440](04-visualizador-inicial-1440.png)

![Visualizador código 1440](08-visualizador-codigo-1440.png)

![Visualizador mobile 390](15-visualizador-390.png)

---

## 9. Riscos técnicos para a nova identidade

| Risco | Onde | Por quê | Mitigação |
|---|---|---|---|
| Métricas do editor | `js/app.js` | `LINE_HEIGHT=22`, `PAD_TOP=10`, `CODE_PAD_LEFT=12` e cache de largura de caractere | Remensurar após `document.fonts.ready`; testar hover, linha atual e `codeFit` |
| Fonte Geist | CSS global | Sem `@font-face`; CSP exige self-host | Preload, `font-display`, fallback e verificação de glifos PT-BR |
| Cores hardcoded | landing/conteudo/styles | 19 âmbares e superfícies fixas não seguem tokens | Tokenizar antes de trocar a paleta |
| Duplicação CSS | landing × conteudo | 54 seletores compartilhados | Alterar as duas folhas e comparar screenshots |
| UI Kit incompleto | `uikit.css` | Cor Ocean, mas tipografia/raio legados | Completar `--ds-font-*` e `--ds-radius-*` antes de usar como referência |
| Cascata do tema | `tokens.css` + páginas | Visualizador remapeia `--bg-*` para `--viz-*` | Camada de tema só com variáveis; testar `data-theme` por página |
| Gaveta sobre o canvas | `styles.css` | Enquadramento preservado pode deixar nós fora do palco | Decidir se o redesign reenquadra ao abrir gaveta |
| Select nativo | `styles.css` | `appearance: base-select` tem fallback | Testar Chromium e Firefox |
| Contraste | tokens de texto | Degraus atuais são próximos | Validar AA e hierarquia com a nova escala |
| `color-scheme` | `styles.css` | Ausente no visualizador | Adicionar no tema, sem alterar layout |
| `theme-color` | 8 HTMLs | Hardcoded `#16181c` | Atualizar manualmente junto do tema |
| Sem teste visual | `tests/` | Não há screenshot/regressão de cor | Criar baselines por página/estado |

---

## 10. Referências visuais — orientação para as próximas etapas

As imagens de referência devem orientar decisões, não serem copiadas:

- **Hierarquia:** títulos com peso e tamanho claros; metadados em mono discreto; ações principais com um único acento.
- **Tipografia:** Geist Sans para UI/leitura, Geist Mono para código, índices, passos e valores. Evitar muitos tamanhos e pesos.
- **Espaçamento:** mais respiro entre blocos; agrupamento por proximidade em vez de caixas.
- **Superfícies:** painéis contínuos, hairlines de 1px, recessos tonais discretos; evitar sombras e glows decorativos.
- **Bordas:** usar borda como limite funcional, não como decoração. Secundário sem borda permanente.
- **Componentes:** botões e inputs discretos; estados ativos com Ocean Teal; feedback funcional apenas quando há erro/sucesso real.
- **Composição:** a home pode ser editorial; o visualizador deve continuar canvas-first. As referências com sidebar não autorizam trocar a arquitetura do produto.

---

## 11. Critérios de conclusão

| Critério | Status |
|---|---|
| Estado original documentado | ✅ |
| Capturas de tela disponíveis | ✅ 16 PNGs + `summary.json` |
| Build registrado | ✅ sucesso, 27 módulos, 445ms |
| Testes registrados | ✅ 313 unit/UI/conteúdo + 107 E2E, 1 skip |
| Erros de console registrados | ✅ 0 erros em 16 capturas |
| Riscos técnicos identificados | ✅ |
| Nenhuma alteração visual/funcional | ✅ |
| Nenhuma dependência instalada | ✅ |
| Nenhum token alterado | ✅ |
| Nenhum componente refatorado | ✅ |

---

## 12. Próximo passo

Aguardando aprovação desta etapa.

A próxima etapa sugerida é a fundação isolada no UI Kit: self-host de Geist, complemento dos tokens `--ds-font-*`/`--ds-radius-*` e validação do botão secundário sem borda. Nenhuma página de produto deve mudar antes da aprovação do baseline e dessa fundação.

---

### Anexos

- [`summary.json`](summary.json) — metadados das capturas, URLs, viewports e erros de console.
- [`logs/build.log`](logs/build.log) — saída do build.
- [`logs/unit-tests.log`](logs/unit-tests.log) — saída de `npm test`.
- [`logs/e2e.log`](logs/e2e.log) — saída de `npm run test:e2e`.
