// Servidor Node: ponte entre o React, o Salesforce (REST) e a IA da Anthropic.
// Lição: a chave da IA e o token do Salesforce ficam AQUI, nunca no navegador.

import http from 'node:http';
import Anthropic from '@anthropic-ai/sdk';
import { normalizeCep, normalizeCnpj, normalizeUf, lookupCep, lookupCnpj, listMunicipalities } from './public-apis.js';

const PORT = process.env.PORT || 3001;
const SF_URL = process.env.SF_INSTANCE_URL; // exemplo: https://minha-org.my.salesforce.com
const SF_TOKEN = process.env.SF_ACCESS_TOKEN;
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

const anthropic = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente
const ID_RE = /^[a-zA-Z0-9]{15,18}$/; // validação de entrada: impede SOQL injection

// Modo demo: roda sem o Salesforce, com dados fictícios
const DEMO = {
    accounts: [
        { Id: '001000000000001AAA', Name: 'Acme (demo)', openOpps: 2, openCases: 3 },
        { Id: '001000000000002AAA', Name: 'Globex (demo)', openOpps: 0, openCases: 0 },
    ],
};

// Mesma regra da Apex AccountHealthService.calculateScore: mantenha as duas iguais.
export function calculateScore(openOpps, openCases) {
    let score = 100 - openCases * 15;
    if (openOpps === 0) score -= 20;
    return Math.max(0, Math.min(100, score));
}

export function statusFor(score) {
    if (score >= 70) return 'Saudável';
    if (score >= 40) return 'Atenção';
    return 'Crítico';
}

async function soql(query) {
    const res = await fetch(`${SF_URL}/services/data/v68.0/query?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${SF_TOKEN}` },
    });
    if (!res.ok) throw new Error(`Salesforce respondeu HTTP ${res.status}`);
    return (await res.json()).records;
}

async function listAccounts() {
    if (!SF_TOKEN) return DEMO.accounts.map(({ Id, Name }) => ({ Id, Name }));
    const records = await soql('SELECT Id, Name FROM Account ORDER BY Name LIMIT 20');
    return records.map(({ Id, Name }) => ({ Id, Name }));
}

async function getHealth(id) {
    if (!SF_TOKEN) {
        const demo = DEMO.accounts.find((a) => a.Id === id);
        if (!demo) throw new Error('Conta não encontrada');
        return build(demo.Id, demo.Name, demo.openOpps, demo.openCases);
    }
    const [acc] = await soql(`SELECT Name FROM Account WHERE Id = '${id}'`);
    if (!acc) throw new Error('Conta não encontrada');
    const [opps] = await soql(`SELECT COUNT(Id) total FROM Opportunity WHERE AccountId = '${id}' AND IsClosed = false`);
    const [cases] = await soql(`SELECT COUNT(Id) total FROM Case WHERE AccountId = '${id}' AND IsClosed = false`);
    return build(id, acc.Name, opps.total, cases.total);
}

function build(id, name, openOpps, openCases) {
    const score = calculateScore(openOpps, openCases);
    return { accountId: id, accountName: name, openOpportunities: openOpps, openCases, score, status: statusFor(score) };
}

async function summarize(health) {
    const prompt = `Resuma em português, em no máximo 3 frases curtas, a saúde da conta "${health.accountName}". ` +
        `Score: ${health.score} (${health.status}). Oportunidades abertas: ${health.openOpportunities}. ` +
        `Casos abertos: ${health.openCases}. Sugira uma ação objetiva.`;
    const msg = await anthropic.messages.create({
        model: MODEL, max_tokens: 300, messages: [{ role: 'user', content: prompt }],
    });
    return msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
}

function send(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
    const parts = new URL(req.url, 'http://localhost').pathname.split('/').filter(Boolean);
    try {
        if (req.method === 'GET' && parts.join('/') === 'api/accounts') {
            return send(res, 200, await listAccounts());
        }
        if (parts[0] === 'api' && parts[1] === 'accounts' && parts[2]) {
            const id = parts[2];
            if (!ID_RE.test(id)) return send(res, 400, { error: 'Id inválido' });
            if (req.method === 'GET' && parts[3] === 'health') {
                return send(res, 200, await getHealth(id));
            }
            if (req.method === 'POST' && parts[3] === 'summary') {
                const health = await getHealth(id);
                return send(res, 200, {
                    summary: await summarize(health)
                });
            }
        }
        // APIs públicas gratuitas (BrasilAPI e IBGE). Só GET, sem chave.
        if (parts[0] === 'api' && parts[1] === 'public') {
            if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
            if (parts[2] === 'cep') {
                const cep = normalizeCep(parts[3]);
                if (!cep) return send(res, 400, { error: 'CEP deve ter 8 dígitos.' });
                const data = await lookupCep(cep);
                return data ? send(res, 200, data) : send(res, 404, { error: 'CEP não encontrado.' });
            }
            if (parts[2] === 'cnpj') {
                const cnpj = normalizeCnpj(parts[3]);
                if (!cnpj) return send(res, 400, { error: 'CNPJ deve ter 14 dígitos.' });
                const data = await lookupCnpj(cnpj);
                return data ? send(res, 200, data) : send(res, 404, { error: 'CNPJ não encontrado' });
            }
            if (parts[2] === 'municipios') {
                const uf = normalizeUf(parts[3]);
                if (!uf) return send(res, 400, { error: 'Código de UF do IBGE inválido (11 a 53)' });
                const data = await listMunicipalities(uf);
                return data ? send(res, 200, data) : send(res, 404, { error: 'UF não encontrada' });
            }
        }
        send(res, 404, { error: 'Rota não encontrada' });
    } catch (err) {
        console.error(err);
        send(res, 500, { error: err.message }); // shortcut: mensagem simples, sem stack ao cliente.
    }
});

// Levanta o servidor só quando executado diretamente (permite importar funções nos testes).
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
    server.listen(PORT, () => console.log(`API em http://localhost:${PORT} (modo ${SF_TOKEN ? 'Salesforce ' : 'demo'})`));
}

export default server