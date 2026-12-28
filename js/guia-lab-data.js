(function (global) {
  'use strict';

  var DSV = (global.DSV = global.DSV || {});

  DSV.GUIA_LABS = {
    array: {
      prelude: [
        'class MeuArray {',
        '  constructor() {',
        '    this.items = [];',
        '    this.tamanho = 0;',
        '  }',
        '  adicionar(valor) {',
        '    this.items[this.tamanho] = valor;',
        '    this.tamanho = this.tamanho + 1;',
        '  }',
        '  inserirEm(indice, valor) {',
        '    if (indice < 0 || indice > this.tamanho) return;',
        '    for (let i = this.tamanho; i > indice; i--) {',
        '      this.items[i] = this.items[i - 1];',
        '    }',
        '    this.items[indice] = valor;',
        '    this.tamanho = this.tamanho + 1;',
        '  }',
        '  removerPorIndice(indice) {',
        '    if (indice < 0 || indice >= this.tamanho) return;',
        '    for (let i = indice; i < this.tamanho - 1; i++) {',
        '      this.items[i] = this.items[i + 1];',
        '    }',
        '    delete this.items[this.tamanho - 1];',
        '    this.tamanho = this.tamanho - 1;',
        '  }',
        '  buscar(valor) {',
        '    for (let i = 0; i < this.tamanho; i++) {',
        '      if (this.items[i] === valor) return i;',
        '    }',
        '    return -1;',
        '  }',
        '}'
      ].join('\n'),
      seed: [
        'const arr = new MeuArray();',
        'arr.adicionar(10);',
        'arr.adicionar(20);',
        'arr.adicionar(30);'
      ],
      expectedType: 'array',
      ops: {
        adicionar: {
          inputs: ['valor'],
          sample: { valor: 40 },
          code: function (v) { return 'arr.adicionar(' + v.valor + ');'; }
        },
        inserirEm: {
          inputs: ['indice', 'valor'],
          sample: { indice: 1, valor: 15 },
          code: function (v) { return 'arr.inserirEm(' + v.indice + ', ' + v.valor + ');'; }
        },
        removerPorIndice: {
          inputs: ['indice'],
          sample: { indice: 1 },
          code: function (v) { return 'arr.removerPorIndice(' + v.indice + ');'; }
        },
        buscar: {
          inputs: ['valor'],
          sample: { valor: 20 },
          code: function (v) { return 'arr.buscar(' + v.valor + ');'; }
        }
      }
    },

    pilha: {
      prelude: '',
      seed: [
        'const pilha = [];',
        'pilha.push(10);',
        'pilha.push(20);'
      ],
      expectedType: 'stack',
      seedCount: 2,
      ops: {
        push: {
          inputs: ['valor'],
          sample: { valor: 30 },
          code: function (v) { return 'pilha.push(' + v.valor + ');'; }
        },
        pop: {
          inputs: [],
          sample: {},
          code: function () { return 'pilha.pop();'; }
        }
      }
    },

    fila: {
      prelude: '',
      seed: [
        'const fila = [];',
        'fila.push("Ana");',
        'fila.push("Bruno");'
      ],
      expectedType: 'queue',
      seedCount: 2,
      ops: {
        enfileirar: {
          inputs: ['valor'],
          sample: { valor: 'Carla' },
          code: function (v) { return 'fila.push(' + JSON.stringify(String(v.valor)) + ');'; }
        },
        desenfileirar: {
          inputs: [],
          sample: {},
          code: function () { return 'fila.shift();'; }
        }
      }
    },

    lista: {
      prelude: [
        'class No {',
        '  constructor(valor) {',
        '    this.valor = valor;',
        '    this.proximo = null;',
        '  }',
        '}',
        'class Lista {',
        '  constructor() {',
        '    this.inicio = null;',
        '  }',
        '  inserirNoInicio(valor) {',
        '    const novo = new No(valor);',
        '    novo.proximo = this.inicio;',
        '    this.inicio = novo;',
        '  }',
        '  inserirNoFim(valor) {',
        '    const novo = new No(valor);',
        '    if (this.inicio === null) {',
        '      this.inicio = novo;',
        '      return;',
        '    }',
        '    let atual = this.inicio;',
        '    while (atual.proximo !== null) {',
        '      atual = atual.proximo;',
        '    }',
        '    atual.proximo = novo;',
        '  }',
        '  removerValor(valor) {',
        '    if (this.inicio === null) return;',
        '    if (this.inicio.valor === valor) {',
        '      this.inicio = this.inicio.proximo;',
        '      return;',
        '    }',
        '    let atual = this.inicio;',
        '    while (atual.proximo !== null && atual.proximo.valor !== valor) {',
        '      atual = atual.proximo;',
        '    }',
        '    if (atual.proximo !== null) {',
        '      atual.proximo = atual.proximo.proximo;',
        '    }',
        '  }',
        '  buscar(valor) {',
        '    let atual = this.inicio;',
        '    while (atual !== null) {',
        '      if (atual.valor === valor) return atual;',
        '      atual = atual.proximo;',
        '    }',
        '    return null;',
        '  }',
        '}'
      ].join('\n'),
      seed: [
        'const lista = new Lista();',
        'lista.inserirNoInicio(30);',
        'lista.inserirNoInicio(20);',
        'lista.inserirNoInicio(10);'
      ],
      expectedType: 'list',
      ops: {
        inserirNoInicio: {
          inputs: ['valor'],
          sample: { valor: 5 },
          code: function (v) { return 'lista.inserirNoInicio(' + v.valor + ');'; }
        },
        inserirNoFim: {
          inputs: ['valor'],
          sample: { valor: 40 },
          code: function (v) { return 'lista.inserirNoFim(' + v.valor + ');'; }
        },
        removerValor: {
          inputs: ['valor'],
          sample: { valor: 20 },
          code: function (v) { return 'lista.removerValor(' + v.valor + ');'; }
        },
        buscar: {
          inputs: ['valor'],
          sample: { valor: 30 },
          code: function (v) { return 'lista.buscar(' + v.valor + ');'; }
        }
      }
    },

    arvore: {
      prelude: [
        'class No {',
        '  constructor(valor) {',
        '    this.valor = valor;',
        '    this.esquerda = null;',
        '    this.direita = null;',
        '  }',
        '}',
        'class ArvoreBinaria {',
        '  constructor() {',
        '    this.raiz = null;',
        '  }',
        '  inserir(valor) {',
        '    const novo = new No(valor);',
        '    if (this.raiz === null) {',
        '      this.raiz = novo;',
        '      return;',
        '    }',
        '    let atual = this.raiz;',
        '    while (true) {',
        '      if (valor < atual.valor) {',
        '        if (atual.esquerda === null) {',
        '          atual.esquerda = novo;',
        '          return;',
        '        }',
        '        atual = atual.esquerda;',
        '      } else {',
        '        if (atual.direita === null) {',
        '          atual.direita = novo;',
        '          return;',
        '        }',
        '        atual = atual.direita;',
        '      }',
        '    }',
        '  }',
        '  buscar(valor) {',
        '    let atual = this.raiz;',
        '    while (atual !== null) {',
        '      if (valor === atual.valor) return atual;',
        '      if (valor < atual.valor) atual = atual.esquerda;',
        '      else atual = atual.direita;',
        '    }',
        '    return null;',
        '  }',
        '  remover(valor) {',
        '    this.raiz = this.removerDe(this.raiz, valor);',
        '  }',
        '  removerDe(no, valor) {',
        '    if (no === null) return null;',
        '    if (valor < no.valor) {',
        '      no.esquerda = this.removerDe(no.esquerda, valor);',
        '      return no;',
        '    }',
        '    if (valor > no.valor) {',
        '      no.direita = this.removerDe(no.direita, valor);',
        '      return no;',
        '    }',
        '    if (no.esquerda === null) return no.direita;',
        '    if (no.direita === null) return no.esquerda;',
        '    let sucessor = no.direita;',
        '    while (sucessor.esquerda !== null) sucessor = sucessor.esquerda;',
        '    no.valor = sucessor.valor;',
        '    no.direita = this.removerDe(no.direita, sucessor.valor);',
        '    return no;',
        '  }',
        '}'
      ].join('\n'),
      seed: [
        'const arvore = new ArvoreBinaria();',
        'arvore.inserir(50);',
        'arvore.inserir(30);',
        'arvore.inserir(70);',
        'arvore.inserir(20);',
        'arvore.inserir(40);'
      ],
      expectedType: 'tree',
      ops: {
        inserir: {
          inputs: ['valor'],
          sample: { valor: 60 },
          code: function (v) { return 'arvore.inserir(' + v.valor + ');'; }
        },
        buscar: {
          inputs: ['valor'],
          sample: { valor: 40 },
          code: function (v) { return 'arvore.buscar(' + v.valor + ');'; }
        },
        remover: {
          inputs: ['valor'],
          sample: { valor: 70 },
          code: function (v) { return 'arvore.remover(' + v.valor + ');'; }
        }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
