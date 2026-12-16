# ED Viz — Etapa 2: Fundação Visual e UI Kit

**Data:** 10/11/2026  
**Branch:** `redesign/etapa-1-baseline`  
**Escopo:** UI Kit interno (`uikit.html`, `css/uikit.css`, `css/tokens.css`, `css/fonts.css`)  
**Status:** concluída; páginas de produto não foram alteradas.

---

## 1. Resumo

A fundação visual da nova identidade foi implementada e validada exclusivamente no UI Kit:

- Geist Sans e Geist Mono locais, em WOFF2, sob SIL Open Font License 1.1.
- Tokens `--ds-font-*`, `--ds-weight-*` e `--ds-radius-*` completos.
- Escala de raio `4 / 6 / 8 / 10 / full`.
- Botões primary, secondary, ghost, danger, small, large e icon refinados.
- Secundário com fundo neutro sutil e sem borda permanente.
- Foco de teclado de 2px Ocean, com offset de 2px.
- Nenhuma página de produto, JavaScript do visualizador, editor ou métrica foi alterada.
- Landing e visualizador permanecem **pixel-idênticos ao baseline** (SHA-256).

---

## 2. Arquivos

### 2.1 Adicionados

| Arquivo | Papel |
|---|---|
| `css/fonts.css` | Declarações `@font-face` de Geist e Geist Mono |
| `fonts/Geist-Variable.woff2` | Geist Sans variável, 100–900 |
| `fonts/GeistMono-Variable.woff2` | Geist Mono variável, 100–900 |
| `fonts/OFL.txt` | Licença SIL Open Font License 1.1 |
| `fonts/README.md` | Origem, versão, hashes e instruções de licença |
| `docs/etapa-2/` | Relatório, capturas, `summary.json`, `validation.json` e logs |

### 2.2 Modificados

| Arquivo | Alteração |
|---|---|
| `css/tokens.css` | Novos tokens de fonte, peso e raio; nenhum token legado foi remapeado |
| `css/uikit.css` | Fontes/raios `--ds-*`, refinamento dos botões, substituição de raios legados |
| `uikit.html` | Preload das fontes, link de `fonts.css`, copy tipográfica e espécimes de raio atualizados |

### 2.3 Não modificados

- `index.html`
- `css/landing.css`
- `css/conteudo.css`
- `css/styles.css`
- `visualizador.html`
- `js/app.js`, `js/views.js`, `js/home.js`, `js/main.js`, `js/uikit.js`
- Editor, métricas de largura de caractere, funcionalidades
- `package.json` / dependências

### 2.4 Git

O working tree já possuía alterações anteriores à Etapa 2. Nenhum reset, checkout destrutivo, clean ou stash foi executado. Nenhum commit foi criado.

---

## 3. Fontes

### 3.1 Origem e licença

- Projeto oficial: <https://github.com/vercel/geist-font>
- Release: **v1.9.2** (06/11/2026)
- Licença: **SIL Open Font License 1.1**
- Copyright: The Geist Project Authors

Arquivos extraídos do pacote oficial:

```text
Geist/webfonts/Geist[wght].woff2       → fonts/Geist-Variable.woff2
GeistMono/webfonts/GeistMono[wght].woff2 → fonts/GeistMono-Variable.woff2
```

SHA-256:

```text
3626EBA547294501C8A4D662C7D9EA3B49734409A4C5A1CCF12FA86429B1687E  Geist-Variable.woff2
5D93EE62680BBEC1ABC5405C2658311F9396F6F9A821EF8551EC463887E600D4  GeistMono-Variable.woff2
```

### 3.2 Implementação

`css/fonts.css` declara:

- `font-family: "Geist"` com `font-weight: 100 900`.
- `font-family: "Geist Mono"` com `font-weight: 100 900`.
- `font-style: normal` (sem itálicos; não são usados).
- `font-display: swap`.
- `src` local em `../fonts/*.woff2`.

O UI Kit usa apenas **400, 500 e 600**, expostos em tokens. O arquivo variável evita baixar uma variante por peso.

`uikit.html` faz:

- `preload` dos dois WOFF2 com `as="font"` e `crossorigin`.
- Link de `css/fonts.css` antes de `tokens.css` e `uikit.css`.
- Nenhuma referência a Google Fonts ou CDN.

As páginas de produto **não** carregam `css/fonts.css` nesta etapa.

### 3.3 Tamanho

| Arquivo | Tamanho |
|---|---:|
| `Geist-Variable.woff2` | 69,48 KB |
| `GeistMono-Variable.woff2` | 71,21 KB |
| Total | ~140,7 KB |

O build gera os dois arquivos com hash em `dist/assets/` e reescreve as URLs no CSS.

---

## 4. Tokens

### 4.1 Tipografia

Adicionados em `tokens.css`:

```css
--ds-font-sans: "Geist", "Segoe UI Variable Text", "Segoe UI", system-ui, ...;
--ds-font-mono: "Geist Mono", "JetBrains Mono", "Cascadia Code", Consolas, ...;
--ds-weight-regular: 400;
--ds-weight-medium: 500;
--ds-weight-semibold: 600;
```

A escala `--ds-text-*` existente foi mantida:

```text
11 / 12 / 13 / 14 / 16 / 20 / 26 / 34 / 44 px
```

Não foram criados tamanhos redundantes nem uma nova escala de espaçamento.

### 4.2 Raio

```css
--ds-radius-xs: 4px;
--ds-radius-sm: 6px;
--ds-radius-md: 8px;
--ds-radius-lg: 10px;
--ds-radius-full: 9999px;
```

Os tokens legados `--radius-xs/sm/md/lg/xl` continuam existindo e **não foram remapeados**. O UI Kit passou a consumir `--ds-radius-*`.

### 4.3 Preservação

- `--accent` e a paleta âmbar antiga permanecem intactos.
- Ocean Teal `#35B8C8` continua em `--ocean-400` / `--ds-accent`.
- Nenhum token antigo foi apagado.
- Nenhum token de produto foi alterado.

---

## 5. Botões refinados

### 5.1 Base

`.uk-btn` agora tem:

- `appearance: none`.
- Altura base de **36px**.
- Raio de **6px** (`--ds-radius-sm`).
- Geist Sans, **13px / 600**, `line-height: 1`.
- Gap de 7px entre ícone e texto.
- Borda transparente por padrão.
- `box-shadow: none`.
- Transição apenas de `background-color`, `border-color` e `color` (140ms).
- Alinhamento central por `inline-flex`.

### 5.2 Variantes

| Variante | Repouso | Hover | Active | Borda |
|---|---|---|---|---|
| Primary | Ocean 400 + texto neutral-950 | Ocean 300 | Ocean 500 | Nenhuma |
| Secondary | neutral-850 + texto neutral-100 | neutral-800 | neutral-700 | Nenhuma |
| Ghost | transparente + neutral-300 | neutral-800 + neutral-100 | neutral-800 | Nenhuma |
| Danger | transparente + error | error-bg + error-hover | error-bg | Nenhuma |

O danger não usa preenchimento vermelho intenso: é texto funcional com wash de erro no hover.

### 5.3 Tamanhos

| Tamanho | Altura | Fonte | Ícone |
|---|---:|---:|---:|
| Small | 30px | 12px | 14px |
| Medium | 36px | 13px | 14px |
| Large | 44px | 14px | 15px |
| Icon | 30/36/44px | — | 14/15px |

### 5.4 Estados

- **Focus-visible:** outline de 2px `--ds-focus` (Ocean 300), offset de 2px.
- **Disabled:** fundo neutral-850, texto neutral-400, borda transparente, `cursor: not-allowed`, opacidade 1.
- **Loading:** mantido; herda raio, fonte e alinhamento.
- **Active:** mudança tonal, sem deslocamento ou sombra.

### 5.5 Contraste

| Estado | Combinação | Razão |
|---|---|---:|
| Primary repouso | `#09090D` sobre `#35B8C8` | **8,37:1** |
| Primary hover | `#09090D` sobre `#65D4DF` | **11,39:1** |
| Primary active | `#09090D` sobre `#249DAC` | **6,15:1** |
| Secondary repouso | `#E7E5ED` sobre `#111118` | **15,06:1** |
| Secondary hover | `#E7E5ED` sobre `#15151D` | **14,55:1** |
| Secondary active | `#E7E5ED` sobre `#1E1E29` | **13,22:1** |
| Ghost repouso | `#9696A5` sobre `#09090D` | **6,82:1** |
| Ghost hover | `#E7E5ED` sobre `#15151D` | **14,55:1** |
| Danger repouso | `#F07482` sobre `#09090D` | **7,12:1** |
| Danger hover | `#F58C98` sobre `#411F29` | **6,26:1** |

Todos acima de 4,5:1 para texto normal.

---

## 6. Atualizações do UI Kit

Além dos botões:

- A copy de tipografia passou de Segoe/JetBrains para **Geist Sans + Geist Mono**, com “2 famílias”.
- O bloco de raio passou a mostrar **4 / 6 / 8 / 10 / full** com os tokens `--ds-radius-*`.
- Todos os componentes do UI Kit que usavam `--radius-*` passaram a usar `--ds-radius-*`.
- Fontes e raios também foram aplicados a cards, inputs, menus, modais, badges, toasts, tabelas, workspace e kit do visualizador.
- Não houve redesenho de layout, espaçamento, cores funcionais ou estrutura dos demais componentes.

Restam apenas raios literais de 2px em micro-indicadores (barra de espaço e thumb do switch), além de `50%`, `0` e `inherit`, que são geometria intencional.

---

## 7. Validação

### 7.1 Build

```text
npm run build
✓ 28 modules transformed
✓ built in 442ms
```

Saídas relevantes:

```text
dist/assets/Geist-Variable-BNK-hTUD.woff2       69.48 kB
dist/assets/GeistMono-Variable-BoRIzn25.woff2   71.21 kB
dist/assets/uikit-*.css                         67.95 kB (12.07 kB gzip)
```

O CSS final contém 2 `@font-face`, URLs locais e **0 URLs externas**.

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

Inclui axe sem violações críticas/sérias no UI Kit em 1440 e 390, navegação por teclado, modal, toast, switch, dropdown, select customizado, reduced motion e ausência de overflow em 1440/1024/768/390.

### 7.4 Fontes e CSP

O UI Kit foi servido por um servidor local com o **mesmo CSP de `vercel.json`**, incluindo `font-src 'self'`.

Resultados:

- `document.fonts.status = "loaded"`.
- `document.fonts.check("16px Geist") = true`.
- `document.fonts.check("600 16px Geist") = true`.
- `document.fonts.check("16px Geist Mono") = true`.
- `document.fonts.check("500 16px Geist Mono") = true`.
- Cobertura PT-BR verificada com `ãõçáéíóúâêôÁÉÍÓÚÂÊÔ`: `true` em Sans e Mono.
- Dois requests `200` com `Content-Type: font/woff2`.
- **0 requisições externas.**
- **0 erros de console.**
- **0 erros de página.**

### 7.5 Teclado e foco

- Tab a partir do primary move para “Depurar”.
- Foco visível calculado: `rgb(101, 212, 223) solid 2px`, offset `2px`.
- Botões têm nome acessível e são alcançáveis por teclado.
- Axe sem violações críticas/sérias.

### 7.6 Responsividade

| Largura | Overflow horizontal |
|---:|---:|
| 1440 | 0px |
| 1024 | 0px |
| 768 | 0px |
| 390 | 0px |
| 320 | 14px |

Em **320px** há 14px de overflow no chrome de navegação horizontal do UI Kit. A suíte cobre 390px e passa; 320px não faz parte dos breakpoints atuais. O overflow está fora dos componentes revisados (botões/tipografia/raio) e não foi corrigido nesta etapa para não expandir o escopo.

### 7.7 Regressão nas páginas de produto

Landing e visualizador foram recapturados nas mesmas condições do baseline e comparados por SHA-256:

```text
Landing 1440:          IDÊNTICO
Visualizador inicial:  IDÊNTICO
```

Isso confirma que as alterações ficaram isoladas no UI Kit.

---

## 8. Capturas de tela

### 8.1 UI Kit atualizado

| Arquivo | Conteúdo |
|---|---|
| [`uikit-hero-1440.png`](uikit-hero-1440.png) | Topo do UI Kit com Geist, 1440×900 |
| [`uikit-1440.png`](uikit-1440.png) | UI Kit completo, 1440×900 |
| [`botoes-1440.png`](botoes-1440.png) | Seção de botões, sem chrome fixo, 1440×900 |
| [`tipografia-1440.png`](tipografia-1440.png) | Espécime Geist, 1440×900 |
| [`raio-1440.png`](raio-1440.png) | Escala de raio 4/6/8/10/full |
| [`uikit-1024.png`](uikit-1024.png) | UI Kit completo, 1024×768 |
| [`uikit-390.png`](uikit-390.png) | UI Kit completo, 390×844 |
| [`botoes-390.png`](botoes-390.png) | Botões em 390×844 |
| [`tipografia-390.png`](tipografia-390.png) | Tipografia em 390×844 |

### 8.2 Comparação com o baseline

- Baseline: [`../baseline/11-uikit-1440.png`](../baseline/11-uikit-1440.png)
- Atualizado: [`uikit-1440.png`](uikit-1440.png)
- Regressão da landing: [`regression-landing-1440.png`](regression-landing-1440.png)
- Regressão do visualizador: [`regression-visualizador-1440.png`](regression-visualizador-1440.png)

### 8.3 Amostras

![UI Kit topo 1440](uikit-hero-1440.png)

![Botões 1440](botoes-1440.png)

![Tipografia 1440](tipografia-1440.png)

![UI Kit mobile 390](uikit-390.png)

---

## 9. Problemas e pontos de decisão

### 9.1 Encontrados

1. **Overflow de 14px em 320px** no chrome de navegação horizontal do UI Kit. 390px está limpo. Não foi corrigido por estar fora do escopo dos botões/tipografia/raio.
2. **Camada genérica restante.** Cards, alerts, badges e toasts ainda são visualmente genéricos; a fundação foi aplicada, mas eles não foram redesenhados nesta etapa.
3. **Pesos literais.** `--ds-weight-*` existe, mas vários textos do UI Kit ainda usam `600`/`500` literais. Normalizar isso exigiria uma varredura tipográfica maior.
4. **Escala tipográfica antiga.** A escala 11–44px foi mantida; tamanhos de 11–12px continuam presentes em labels e metadados. A crítica anterior já apontava texto funcional pequeno.
5. **Danger sem borda.** O botão danger ficou funcional e discreto (texto + wash). Se for necessário um affordance mais forte em contextos destrutivos, isso precisa de decisão.
6. **UI Kit ainda se identifica como v1.0.** O conteúdo foi atualizado, mas a versão do Design System não foi incrementada.
7. **320px não é coberto pela suíte.** A suíte cobre 1440/1024/768/390.
8. **Sem teste automatizado de fonte.** A validação de carregamento foi feita em navegador real, mas não foi adicionada uma asserção permanente no Playwright.

### 9.2 Decisões pendentes

- Confirmar se 320px deve entrar no suporte oficial do UI Kit.
- Confirmar se o danger deve permanecer sem borda ou ganhar um contorno funcional sutil.
- Definir quando `--ds-font-*` e `--ds-radius-*` serão promovidos às páginas de produto.
- Definir a estratégia de migração das métricas do editor ao trocar a fonte global.
- Definir se o UI Kit será versionado como v1.1 após esta fundação.
- Definir se haverá uma etapa específica para refinar cards/alerts/badges/toasts.

---

## 10. Critérios de conclusão

| Critério | Status |
|---|---|
| UI Kit representa a fundação visual | ✅ |
| Geist local funcionando | ✅ |
| CSP `font-src 'self'` respeitado | ✅ |
| Tokens `--ds-font-*` / `--ds-weight-*` / `--ds-radius-*` | ✅ |
| Botões refinados em todas as variantes | ✅ |
| Foco, disabled, hover, active e loading | ✅ |
| Contraste AA | ✅ |
| Build | ✅ |
| Testes unitários/UI/conteúdo | ✅ 313 |
| Testes E2E | ✅ 107 passaram, 1 skip |
| UI Kit desktop e mobile | ✅ 1440 / 1024 / 390 |
| Páginas de produto intocadas | ✅ pixel-idênticas |
| Dependências instaladas | ✅ nenhuma |
| Tokens legados preservados | ✅ |
| Commit realizado | ❌ nenhum (não solicitado) |

---

## 11. Próximo passo

Aguardando aprovação da Etapa 2.

Nenhuma alteração deve ser feita na Landing, Guia ou Visualizador antes da aprovação. A próxima etapa deve tratar da aplicação gradual da fundação, começando por uma página piloto e mantendo o UI Kit como referência.

---

### Anexos

- [`summary.json`](summary.json) — fontes, checks e capturas.
- [`validation.json`](validation.json) — estilos computados, contraste, overflow e regressão.
- [`logs/build.log`](logs/build.log)
- [`logs/unit-tests.log`](logs/unit-tests.log)
- [`logs/e2e.log`](logs/e2e.log)
