// node pedido.test.js
const assert = require('assert');
const { buildMessage } = require('./js/pedido.js');

const items = [
  { nome: 'Heineken', det: 'Long neck', preco: 12, qtd: 2 },
  { nome: 'Caipiroska', det: 'Morango e Kiwi · Pouco açúcar', preco: 20, qtd: 1 },
  { nome: 'Mandioca frita', det: '', preco: 30, qtd: 1 },
];
const e = buildMessage(items, { nome: 'Ana', tel: '', modo: 'entrega', endereco: 'Rua A, 10', bairro: 'Centro', ref: '', pag: 'dinheiro', troco: '100', obs: '' });
assert.strictEqual(e.total, 74);
assert.ok(e.text.includes('2x Heineken (Long neck) - R$ 24,00'));
assert.ok(e.text.includes('1x Mandioca frita - R$ 30,00'));
assert.ok(e.text.includes('*Entrega:* Rua A, 10 - Centro'));
assert.ok(e.text.includes('Dinheiro (troco para 100)'));
assert.ok(e.text.includes('Taxa de entrega: a combinar'));
const r = buildMessage(items, { nome: 'Ana', modo: 'retirada', pag: 'pix' });
assert.ok(r.text.includes('*Retirada no balcão*'));
assert.ok(!r.text.includes('Taxa de entrega'));
console.log('ok');
