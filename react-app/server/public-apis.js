// APIs públicas e gratuitas, sem chave de acesso:
// - BrasilAPI (CEP, CNPJ): https://brasilapi.com.br/docs
// - IBGE (municípios): https://servicodados.ibge.gov.br/api/docs
// Lição: "gratuita" não significa "sem limites". Use timeout e trate erros sempre.

const BRASIL_API = 'https://brasilapi.com.br/api';
const IBGE_API = 'https://servicodados.ibge.gov.br/api/v1';
const TIMEOUT_MS = 8000;

// ---------- Validação de entrada (trust boundary) ----------

export function onlyDigits(value){
    return String(value ?? '').replace(/\D/g, '');
}

// Aceita "01310-100" ou "01310100"; devolve null se for inválido.

export function normalizeCep(value){
    const digits = onlyDigits(value);
    return digits.length === 8 ? digits : null;
}

// CNPJ Alfanumérico

export function validarCnpjAlfanumerico(cnpj) {
    if (typeof cnpj !== 'string') {
        return false;
    }

    // Normaliza o CNPJ
    cnpj = cnpj
        .trim()
        .toUpperCase()
        .replace(/[.\-/\s]/g, '');

    // Verifica o formato
    if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj)) {
        return false;
    }

    // Rejeita sequências numéricas repetidas
    if (/^(\d)\1{13}$/.test(cnpj)) {
        return false;
    }

    const pesosPrimeiroDV = [
        5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
    ];

    const pesosSegundoDV = [
        6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
    ];

    function calcularDigito(base, pesos) {
        let soma = 0;

        for (let i = 0; i < pesos.length; i++) {
            const valor = base.charCodeAt(i) - 48;
            soma += valor * pesos[i];
        }

        const resto = soma % 11;

        return resto < 2 ? 0 : 11 - resto;
    }

    const base = cnpj.substring(0, 12);

    // Calcula primeiro dígito
    const primeiroDV = calcularDigito(
        base,
        pesosPrimeiroDV
    );

    // Calcula segundo dígito
    const segundoDV = calcularDigito(
        base + primeiroDV,
        pesosSegundoDV
    );

    // Compara os dígitos calculados com os informados
    return cnpj.substring(12) ===
        `${primeiroDV}${segundoDV}`;
}

// Código IBGE de UF vai de 11 (Rondônia) a 53 (Distrito Federal).

export function normalizeUf(value){
    const digits = onlyDigits(value);
    const n = Number(digits);
    return digits.length === 2 && n >= 11 && n <= 53 ? digits : null;
}

// ---------- Chamadas HTTP ----------

async function getJson(url){
    const res = await fetch(url, {
        // Algumas APIs bloqueiam o User-Agent padrão do Node (403). Identificar o cliente resolve.
        headers: {Accept: 'application/json', 'User-Agent' : 'salesforce-react-ai-lab/1.0'},
        signal: AbortSignal.timeout(TIMEOUT_MS), // não deixa a requisição pendurada
    });
    if(res.status === 400 || res.status === 404) return null; // "não encontrado" não é erro do servidor
    if(!res.ok) throw new Error(`API pública respondeu HTTP ${res.status}`);
    return res.json();
}

export async function lookupCep(cep){
    const data = await getJson(`${BRASIL_API}/cep/v2/${cep}`);
    if(!data) return null;
    return{
        cep: data.cep,
        street: data.street,
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
    };
}

export async function loockupCnpj(cnpj){
    const data = await getJson(`${BRASIL_API}/cnpj/v1/${cnpj}`);
    if(!data) return null;
    return{
        cnpj: data.cnpj,
        legalName: data.razao_social,
        tradeName: data.nome_fantasia,
        status: data.descricao_situacao_cadastral,
        city: data.municipio,
        state: data.uf,
        mainActivity: data.cnae_fiscal_descricao,
        openedAt: data.data_inicio_atividade,
    };
}

export async function listMunicipalities(uf){
    const data = await getJson(`${IBGE_API}/localidades/estados/${uf}/municipios`);
    if(!data) return null;
    return data
    .map((m) => ({id: m.id, name: m.nome}))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}