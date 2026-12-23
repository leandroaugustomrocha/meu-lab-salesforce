// Testes das validações de entrada das APIs públicas (rodar nmp test)
// Lição: validar a entrada é a primeira linha de defesa. Testar validação é barato e evita bugs caros

import{test} from 'node:test';
import assert from 'node:assert/strict'
import {normalizeCep, normalizeCnpj, normalizeUf} from './public-apis.js';

test('CEP aceita com ou sem traço', () => {
    assert.equal(normalizeCep('07662-535'), '07662535');
    assert.equal(normalizeCep('07662535'), '07662535');
});

test('CEP inválido vira null', () => {
    assert.equal(normalizeCep('1234'), null);
    assert.equal(normalizeCep('abc'), null);
    assert.equal(normalizeCep('undefined'), null);
});

test('CNPJ aceita com ponyuação', () => {
    assert.equal(normalizeCnpj('00.000.000/0001-91'), '00000000000191');
});

test('CNPJ com tamanho errado vira null', () => {
    assert.equal(normalizeCnpj('123'), null);
});

test('UF do IBGE vai de 11 a 53', () => {
    assert.equal(normalizeUf('35'), '35');
    assert.equal(normalizeUf('10'), null);
    assert.equal(normalizeUf('54'), null);
    assert.equal(normalizeUf('SP'), null);
})