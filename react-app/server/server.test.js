// Testes da Regra de Negócio em JavaScript (rodar: npm test)
// Lição: a mesma regra existe em Apex e em JS; esses testes garantem que a versão JS não muda sozinha.

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateScore, statusFor} from './server.js';

test('conta sem problemas tem score 100', () => {
    assert.equal(calculateScore(1, 0), 100);
});

test('cada caso aberto tira 15 pontos', () => {
    assert.equal(calculateScore(1, 1), 85);
    assert.equal(calculateScore(1, 2), 70);
});

test('sem oportunidade aberta tira 20 pontos', () => {
    assert.equal(calculateScore(0, 0), 80);
});

test('score nunca fica abaixo de 0', () => {
    assert.equal(calculateScore(0, 20), 0);
});

test('status segue as faixas', () => {
    assert.equal(statusFor(90), 'Saudável');
    assert.equal(statusFor(50), 'Atenção');
    assert.equal(statusFor(10), 'Crítico');
});