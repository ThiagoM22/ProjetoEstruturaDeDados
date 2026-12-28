# ED Viz — Visualizador de Estruturas de Dados

> **Escreva (ou escolha) um código JavaScript e veja a estrutura de dados rodar passo a passo** — com a linha em execução destacada, ponteiros, variáveis, pilha de chamadas e a saída do `console`.

[![Demo](https://img.shields.io/badge/%E2%96%B6_demo-edviz--rouge.vercel.app-e5a66a?style=flat-square)](https://edviz-rouge.vercel.app)
[![Licença MIT](https://img.shields.io/github/license/ThiagoM22/ProjetoEstruturaDeDados?style=flat-square)](LICENSE)
![JavaScript puro](https://img.shields.io/badge/JavaScript-puro-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)

**[▶ Abrir o ED Viz](https://edviz-rouge.vercel.app)** · **[Rodar localmente](#rodando-localmente)**

![ED Viz executando a busca em uma árvore binária de busca](docs/img/arvore.png)

O ED Viz é uma aplicação **estática** (HTML/CSS/JS puro no runtime, build com Vite) para aprender
estrutura de dados **vendo o próprio código executar**: você escreve `pilha.push(10)` ou uma classe
de árvore e o portal desenha a estrutura a cada passo, sincronizada com o código, com o inspetor e
com o console de reprodução.

O site publicado não precisa de backend, banco nem conta. Para desenvolver, Node.js + npm.
A **home** abre com uma demonstração interativa real do visualizador (cinco estruturas, execução,
passo a passo e trilha), apresenta os recursos do interpretador, leva ao **Guia de estruturas** —
um hub com uma página por estrutura, com explicação ilustrada, laboratório interativo, figura
anotada e todos os exemplos em cards com miniplayer e link **Abrir no Visualizador** para abrir o
exemplo no **Visualizador** (`visualizador.html`), que é o editor livre do usuário e também aceita
`?exemplo=<id>` para carregar um exemplo do Guia no editor.

## O que você vê

- **A estrutura desenhada e animada** — pilha, fila, lista simples/duplamente encadeada, árvore
  binária ou array (por índice ou com tamanho manual). Elementos deslizam, entram e saem com
  animação (FLIP) para mostrar *o que* mudou.
- **A linha que está executando**, destacada no editor com um `▶` na margem.
- **Os ponteiros** (`atual`, `no`, `raiz`, `inicio`…) etiquetados sobre os nós; na árvore o
  ponteiro ativo é indicado pela **cor do nó**, sem texto.
- **A pilha de chamadas** — essencial para enxergar a recursão de percursos e buscas.
- **O valor de uma variável sob o mouse** — segure sobre `node.value`, `node.left.value` ou
  `this.#root` e veja o valor real daquele objeto no passo atual.
- **A saída do `console.log` vinculada ao passo** em que foi impressa (clique para pular até ele).
- **Explicação em linguagem natural** do passo atual: *"A busca por níveis encontrou a primeira
  posição disponível: o filho direito do nó A."*
- **Playback completo**: play/pause, velocidade (0,5×–4×), passo a passo, barra de progresso e
  teclado.
- **Modo debug** (`F10`): o código espera uma tecla por linha, como um debugger.
- **Pan e zoom** no desenho, com enquadramento automático, e layout responsivo.

## Estruturas suportadas

| Estrutura | Como é desenhada |
|---|---|
| **Pilha** | Caixas empilhadas com índice, topo e base; `push`/`pop` animados |
| **Fila** | Nós na horizontal com indicadores **FRONT**/**REAR**; fila com índices mostra só a janela viva `[#inicio, #fim)` |
| **Lista encadeada** | Nó dividido em **VALUE** e **NEXT**, etiqueta **HEAD** e terminador **∅** |
| **Lista duplamente encadeada** | Nó **PREV \| VALUE \| NEXT**, **HEAD**/**TAIL** e setas de ida e volta em pistas separadas |
| **Árvore binária** | Nós circulares, conexões em curva S e destaque do nó da operação e dos já visitados; funciona para BST e árvore simples |
| **Array com tamanho manual** | Células com índice fixo; `#items` e `#tamanho` como coisas distintas, buracos do `delete` e deslocamentos manuais |
| **Array por índice** | Array comum usado por posição (`v[0] = 9`), com a célula escrita em destaque |

<p align="center">
  <img src="docs/img/pilha.png" alt="Pilha com array: push e pop" width="32%">
  <img src="docs/img/fila.png" alt="Fila com índices: FRONT e REAR" width="32%">
  <img src="docs/img/lista-dupla.png" alt="Lista duplamente encadeada" width="32%">
</p>

A detecção é automática: arrays com `push/pop`, classes `Pilha`/`Stack`, nós com
`proximo`/`next`, raízes em `raiz`/`#root`, wrappers como `MeuArray`… Se o palpite não for ideal,
o seletor **Visualização** permite trocar a estrutura exibida.

## Guia de estruturas

O **Guia de estruturas** é um hub (`guia/index.html`) com uma página própria para cada estrutura:
`guia/array.html`, `guia/pilha.html`, `guia/fila.html`, `guia/lista-encadeada.html` e
`guia/arvore-binaria.html`. Cada página traz:

- **O que é / Como funciona / Erros comuns**, em linguagem simples, com ilustrações autorais e os
  rótulos reais do Visualizador (`FRONT`/`REAR`, `HEAD`/`TAIL`, `PREV`/`NEXT`, `← topo`/`base`, `∅`);
- **Experimente**: um laboratório real — botões e campos acrescentam instruções de verdade a um
  pequeno programa, interpretado pelo mesmo motor e desenhado pelo mesmo renderizador do app, com
  desfazer, limpar e validação de entrada;
- **Como ler no desenho**: figura técnica interativa que destaca as partes do desenho por clique ou
  teclado;
- **Exemplos (N)**: todos os exemplos daquela estrutura (1/2/4/3/6), cada um em um card com
  **miniplayer real** (passo anterior, play/pause, próximo e contagem) e o link **Abrir no
  Visualizador**, que abre o exemplo no editor do app — clicar no card fora dos controles do
  miniplayer também segue para o Visualizador.

O **Visualizador** não tem seletor, abas nem prévia de exemplos: ele é o editor livre do
usuário, com um único buffer em `edviz.code` (migrando `edviz.buffers`/`edviz.example` antigos).
O link `visualizador.html?exemplo=<id>` (usado nos cards do Guia) carrega o exemplo no editor e
abre já no passo de prévia — ou no passo pedido com `&passo=N` —, sem sobrescrever o código salvo
até o usuário editar; um id desconhecido cai no editor salvo normal.

## Rodando localmente

Pré-requisitos: **Node.js 20+ e npm**.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera dist/
npm run preview   # serve dist/ em http://localhost:4173
```

No Windows, `iniciar.cmd` instala as dependências na primeira vez e abre o `npm run dev`.

O runtime não tem dependências: o Vite é ferramenta de desenvolvimento e build. O `dist/` é o que
vai para o ar.

## Como usar

1. No **Guia de estruturas**, escolha uma estrutura e use o laboratório, o miniplayer dos exemplos ou **Abrir no Visualizador**; no **Visualizador**, edite o código ou escreva o seu.
2. Clique em **Executar ▶** (ou `Ctrl+Enter`). A execução começa a tocar do primeiro passo.
3. Navegue pelos passos; a estrutura, as variáveis, as chamadas e o console acompanham.
4. Segure o mouse sobre uma variável para ver o valor dela naquele passo.
5. Arraste para mover o desenho e use a roda para dar zoom (ou os controles `−`, `100%`, `+`,
   ajustar à tela).

| Atalho | Ação |
|---|---|
| `Ctrl+Enter` | Executar |
| `Espaço` | Play / pause |
| `←` / `→` | Passo anterior / próximo |
| `Home` / `End` | Primeiro / último passo |
| `←` / `→` com foco no painel Variáveis | Expandir / recolher objeto ou array |
| `F10` | Entrar no modo debug (passo por tecla) |
| `Esc` | Sair do debug; no editor, devolver o foco aos controles |
| `Tab` | No editor, inserir dois espaços |
| `Ctrl+M` | Alternar o editor entre “Tab insere espaços” e “Tab move o foco” |

## Testes

```bash
npm test          # núcleo + UI simulada + conteúdo e navegação
npm run test:e2e  # navegador real (Playwright, Chromium + Firefox)
npm run test:all  # tudo
```

Na primeira vez com os testes de navegador:

```bash
npm install
npx playwright install chromium firefox
```

Os testes cobrem precedência de operadores, classes e campos privados, recursão, limites de
laço/recursão e erros com a linha correta; as quatro variantes de árvore (BST, remoção, árvore
simples e promoção), as duas listas (invariantes de `head`/`tail`, setas nos dois sentidos,
percurso reverso) e o `MeuArray` (`#items` × `#tamanho`, buracos do `delete`, deslocamentos);
a dica de variável no hover, a lista de comandos, o enquadramento e os 16 exemplos. Na home:
links internos, cartões de estrutura, a demonstração interativa (troca de estrutura, reprodução,
pausa, trilha, teclado e menu móvel) e o link da demo para a página da estrutura no Guia. O Guia é
coberto por testes de conteúdo (as seis páginas, os 16 exemplos uma vez na página certa,
contagens, rótulos reais, laboratório e link para o Visualizador) e no navegador (âncoras abaixo do
cabeçalho, figura por teclado, laboratório real em todas as estruturas, miniplayers e link para o
Visualizador, 360px, axe, leitura sem JavaScript, estado do índice e cabeçalho). O Visualizador livre
tem testes próprios de estado vazio, carga de `?exemplo=` e `&passo=N`, preservação do código
salvo, migração de `edviz.buffers` e persistência em `edviz.code`. No navegador: layout real, foco e teclado, janela
estreita, `prefers-reduced-motion` e acessibilidade (axe). O e2e roda contra o **build de
produção** servido pelo `vite preview`.

## Subconjunto de JavaScript

O ED Viz tem um **interpretador didático próprio** — não é o motor do navegador. Ele suporta o
que aparece em código de estrutura de dados na faculdade:

- `let`/`const`/`var`, operadores, `if`/`else`, `while`, `do/while`, `for` clássico e `for...of`;
- `function`, recursão, arrow functions, `return`, `break`, `continue`;
- `class` com `constructor`, métodos, campos de instância (inclusive `#privados`) e `this`, `new`;
- `delete`, arrays, objetos e os principais métodos de array/string;
- `console.*`, `Math.*`, `JSON`, `Object.*`, `Array.*`, `Number`, `String`, `Boolean`,
  `parseInt`/`parseFloat`, `isNaN`, `typeof`.

**Não suportado:** `extends`, `static`/`get`/`set`/`async`, parâmetros com valor padrão,
`try/catch`, `async/await`, regex, generators, `switch`, `for...in`, desestruturação, `**`, `??`,
`?.`, spread/rest, `Map`/`Set`, módulos e `new Array(...)`. Esses casos falham com uma mensagem
explícita de "não é suportado" — o portal avisa o que não faz em vez de acusar uma variável
inexistente.

> **Proteções:** limite de 20.000 passos e 500 chamadas aninhadas. Se estourar, provavelmente há
> laço ou recursão sem fim.

<details>
<summary><b>Lista completa de métodos e funções suportados</b></summary>

**Arrays:** `push, pop, shift, unshift, splice, slice, concat, join, indexOf, lastIndexOf,
includes, reverse, sort, forEach, map, filter, find, findIndex, reduce, some, every, fill`.

**Strings:** `charAt, indexOf, includes, startsWith, endsWith, slice, substring, split,
toUpperCase, toLowerCase, trim, repeat, padStart, padEnd, replace`.

**Globais:** `console.log/warn/error/info`, `Math.*`, `JSON.stringify/parse`,
`Object.keys/values/entries`, `Array.isArray/from`,
`Number.isNaN/isInteger/isFinite/parseInt/parseFloat`, `String`, `Boolean`,
`parseInt`, `parseFloat`, `isNaN`, `typeof`.

</details>

## Exemplos incluídos

São **16 exemplos prontos**, na ordem da disciplina:

| Exemplo | O que demonstra |
|---|---|
| Array com tamanho manual (MeuArray) | `adicionar`/`editar`/`remover`/`obterElemento`/`inserirEm`/`removerPorIndice`…, `#items` × `#tamanho`, deslocamentos e buracos |
| Pilha com array | LIFO, topo e eventos de `push`/`pop` |
| Pilha com classe | encapsulamento em `this.itens` |
| Fila com array | FIFO com `push`/`shift`, indicadores FRONT/REAR |
| Fila com classe | `enfileirar`/`desenfileirar`/`frente`/`estaVazia`/`tamanho` |
| Fila com campos privados | `#itens` encapsulado de verdade |
| Fila com índices | fila sem `shift`, janela viva `[#inicio, #fim)` |
| Lista encadeada | nós com `proximo`, ponteiro `atual` percorrendo |
| Lista simplesmente encadeada | `insertAtBeginning`/`insertAtEnd`/`removeByValue`/`find`…, VALUE/NEXT e HEAD |
| Lista duplamente encadeada | `append`/`prepend`/`insertAt`/`removeAt`/`transverseReverse`…, PREV/VALUE/NEXT |
| Árvore binária — percurso em-ordem | recursão, pilha de chamadas e ordem de visita |
| Árvore binária — busca iterativa | ponteiro `atual` descendo pela árvore |
| BST — inserção, busca e percursos | regra menor→esquerda, `#root` privada e percursos em/pré/pós |
| BST — remoção | folha, um filho, dois filhos (sucessor = menor da direita), raiz e duplicados |
| Árvore binária simples — inserção por nível | BFS preenchendo da esquerda para a direita |
| Árvore binária simples — remoção com promoção | folha, um filho, dois filhos e raiz |

> **Árvore simples × de busca:** os exemplos "simples" não ordenam por valor — a inserção procura
> a primeira vaga em ordem de nível e a remoção promove os filhos pela regra do código. Os demais
> são árvores binárias de busca, o que permite comparar as duas.

## Interface

- Tema escuro com tokens compartilhados em `css/tokens.css` e visualizador em One Dark Pro
  (`css/visualizador.css` + `css/estruturas.css`), com acento azul `#61AFEF` para ação, foco e
  linha atual.
- Editor único de código próprio, sem seletor ou abas de exemplo; o texto persiste no navegador
  (`edviz.code`) e o estado vazio orienta a escrever o código ou conhecer o Guia. O link
  `visualizador.html?exemplo=<id>` carrega o exemplo do Guia no editor já na prévia (ou em
  `&passo=N`) sem gravar por cima do código salvo até o usuário editar.
- Workspace **canvas-first**: o desenho ocupa a área inteira e as abas laterais **Código** e
  **Inspetor** abrem gavetas sob demanda. Em telas largas as gavetas dividem espaço com o palco;
  em telas estreitas uma cobre o desenho por vez, sem perder o passo nem a câmera.
- Área de visualização quase preta com grid técnico, **pan/zoom** e enquadramento automático
  ao executar, redimensionar ou abrir uma gaveta.
- Inspetor com **Estrutura**, **Variáveis**, **Chamadas** e **Estado** em abas — uma seção por
  vez, sem empilhar um debugger inteiro. **Comandos**, **Eventos** e **Saída** vivem no histórico
  do rodapé, que abre por cima do palco.
- Faixa de explicação acima dos controles com a operação atual (Inserção, Busca, Percurso…) e o
  passo; transporte com a timeline e a velocidade na mesma faixa.

<details>
<summary><b>Detalhes do desenho de cada estrutura</b></summary>

**Pilha, fila e array** compartilham a mesma linguagem visual: superfícies escuras, borda de 1px,
tipografia monoespaçada e destaque âmbar no elemento ativo. Na fila, **FRONT** é o primeiro a
sair e **REAR** o último a entrar; com um único elemento os dois apontam para o mesmo nó, e com
a fila vazia nenhum indicador aparece. Na variante com índices, o desenho mostra só a janela viva:
FRONT é `#inicio`, REAR é `#fim - 1` e os buracos do `delete` ficam fora.

**Árvore binária:** nós circulares, conexões finas e hierarquia raiz→filhos, sem rótulos
permanentes de "esquerda/direita" nem etiquetas de texto sobre os nós. O tamanho dos nós e o
espaçamento entre níveis se adaptam ao tamanho da árvore (pequenas ganham nós maiores; grandes
são navegadas por zoom/pan). O nó da operação recebe âmbar forte, os já visitados na mesma
operação ficam em âmbar suave, a vaga da próxima inserção aparece pontilhada e a conexão
criada/alterada é revelada progressivamente. Uma seta contextual mostra a transição real do
ponteiro entre as etapas (varredura da BFS, descida da busca, recursão dos percursos).

**Lista simplesmente encadeada:** cada nó é uma caixa **VALUE** (com mais destaque) e **NEXT**
(a referência); a seta parte da região NEXT e nunca é desenhada dentro dela. **HEAD** é uma
etiqueta ligada ao primeiro nó por uma linha-guia fina, e o fim da corrente é o indicador
compacto **∅** — que não vira nó, não conta no tamanho e preserva a referência real
(`undefined`/`null`) no título. Na lista vazia, o diagrama mostra `HEAD → ∅`. Um nó recém-criado
que ainda não foi ligado aparece tracejado, "fora da lista", até a ligação acontecer.

**Lista duplamente encadeada:** cada nó tem **PREV | VALUE | NEXT** e, entre cada par, duas
pistas de setas — a de cima é a ida (`next` de A para B) e a de baixo é a volta (`prev` de B para
A), em linhas paralelas alinhadas no mesmo eixo. **HEAD** e **TAIL** marcam as extremidades, e
as pontas nulas viram o indicador **∅** (no início para `head.prev`, no fim para `tail.next`); na
lista vazia, `HEAD → ∅ ← TAIL`. O percurso reverso acende a seta de volta conforme `current` desce
pelo `prev`.

**Array com tamanho manual (MeuArray):** cada posição é uma célula com o **índice** numa faixa
própria acima (o índice nunca desliza) e o valor dentro. O array interno (`#items`) e o tamanho
lógico (`#tamanho`) são desenhados como coisas distintas — a legenda mostra `tamanho = N` e,
quando o array interno tem mais posições, `#items.length = M`, com as posições fora do tamanho em
células tracejadas. O `delete` vira uma célula vazia (buraco), nunca confundida com um `undefined`
armazenado. Nos deslocamentos, o valor **desliza** de uma célula para a vizinha (FLIP) com uma
etiqueta discreta `← valor de [i]`; na busca, as posições examinadas ficam em âmbar suave e a
encontrada em âmbar forte.

</details>

## Detecção automática

| Estrutura | Como é reconhecida |
|---|---|
| **Pilha** | variável/classe `pilha`/`stack`, ou array com `push`/`pop` |
| **Fila** | nome `fila`/`queue`, array com `push`/`shift` (ou `unshift`/`pop`) ou classe com array interno e índices `#inicio`/`#fim` |
| **Lista encadeada** | nós com `proximo`/`next`; início em `inicio`/`head` (inclusive `#head`). Com `prev`/`anterior` nos nós (ou `#tail` no wrapper), é desenhada como dupla |
| **Árvore binária** | nós com `esquerda`/`direita` (ou `left`/`right`); raiz em `raiz`/`root` (inclusive `#root`, ou classe `Arvore*`/`Tree*`) |
| **Array com tamanho manual** | objeto com array interno (`#items`, `items`, `itens`…) e tamanho numérico (`#tamanho`, `size`…), como `MeuArray`; o wrapper sobrevive ao `limpar()` |
| **Array por índice** | array global comum usado por posição, como `const v = [1, 2, 3]; v[0] = 9` |

O trace é gravado na ordem real de conclusão dos comandos, então o passo a passo acompanha a
execução sem "pulos para trás". Nós visitados por `atual`/`no`/`current` ficam destacados em
âmbar; as visitas somem ao trocar de operação.

## Estrutura do projeto

```
index.html              home: apresentação, demonstração e índice de estruturas
guia/index.html         hub do guia de estruturas
guia/array.html         guia da estrutura Array
guia/pilha.html         guia da estrutura Pilha
guia/fila.html          guia da estrutura Fila
guia/lista-encadeada.html guia da estrutura Lista encadeada
guia/arvore-binaria.html  guia da estrutura Árvore binária
visualizador.html       a ferramenta (editor livre, playback e painéis)

css/tokens.css          tokens compartilhados (cores, tipografia, espaçamento)
css/styles.css          tema escuro e layout da ferramenta
css/home.css            página inicial e demonstração interativa
css/guia.css            leitura, figuras, laboratório e players do guia
css/estruturas.css      regras dos desenhos (pilha, fila, lista, árvore, array)
js/main.js              entrada do Vite: importa os módulos na ordem
js/util.js              utilitários e formatação de valores
js/tokenizer.js         tokenizador do subconjunto de JS
js/parser.js            parser (AST com número de linha em cada nó)
js/interpreter.js       interpretador + trace (passos, eventos, ponteiros)
js/examples.js          os 16 exemplos prontos
js/anim.js              animação FLIP (movimentos, entradas e saídas)
js/views.js             detecção de estruturas + renderização (SVG/HTML animado)
js/app.js               editor, playback e painéis
js/home.js              demonstração interativa da página inicial
js/guia.js              entrada das páginas de estrutura (importa motor + módulos do guia)
js/guia-chrome.js       cabeçalho, índice ativo, menu móvel e figura anotada
js/guia-lab-data.js     dados dos laboratórios (prelúdios, sementes e operações)
js/guia-lab.js          controlador do laboratório real
js/guia-player.js       trace e miniplayer compartilhado dos exemplos
js/rough.js             traço "à mão" determinístico (reservado, não usado na interface)
vite.config.mjs         build multi-page (8 HTMLs) com saída em dist/
iniciar.cmd             atalho Windows: instala e abre o npm run dev
docs/img/               capturas do README
tests/                  testes do núcleo, UI simulada, conteúdo e e2e (Playwright)
tests/e2e/_exemplos.js  helper dos testes e2e (carrega exemplo pelo editor)
tests/e2e/guia.spec.js  testes do guia no navegador (Playwright)
tests/e2e/visualizador-livre.spec.js  testes do Visualizador livre e de ?exemplo=
playwright.config.js    configuração dos testes e2e (Chromium + Firefox)
vercel.json             build, cabeçalhos de segurança e cache do deploy
.vercelignore           o que não vai para o upload do deploy
dist/                   build gerado (não versionado)
```

## Publicação (Vercel)

O ED Viz é um site **estático com build Vite**: publicar é rodar `npm run build` e entregar `dist/`.
Não há backend, banco nem variáveis de ambiente.

- **Via Git:** importe o repositório na Vercel. O framework Vite é detectado e o build roda
  `npm run build`; o `vercel.json` fixa `buildCommand` e `outputDirectory`.
- **Via CLI:** `npx vercel` (preview) e `npx vercel --prod`.
- **Cabeçalhos:** o `vercel.json` define `Content-Security-Policy`, `X-Content-Type-Options`,
  `Referrer-Policy` e cache imutável para os assets com hash em `/assets/`.
- **Rollback:** publique de novo um commit anterior — o site não guarda estado no servidor.
- **Rascunhos:** o código do usuário fica no `localStorage` do navegador, por aba.
- **Limpeza:** o `.vercelignore` deixa testes, `dist/`, `iniciar.cmd` e documentos internos fora
  do upload.

## Ideias de evolução

- Novos visualizadores: grafo, tabela hash, `Map`/`Set`.
- Exportar o trace em JSON e compartilhar um link com exemplo + passo (o link direto já
  abre no passo; falta o botão de copiar).
- Modo "exercício": o portal propõe um objetivo e verifica a estrutura final.

## Licença

Distribuído sob a licença **MIT** — veja [`LICENSE`](LICENSE).

## Recado

> O portal existe para **entender**, não para substituir a implementação. Escreva o código,
> errôneo mesmo, rode, veja o passo a passo — e depois reimplemente do zero sem ele.
