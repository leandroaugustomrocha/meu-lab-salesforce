import { useState } from 'react';
import { getJson } from './api.js';

// Consultas com APIs públicas gratuitas (BrasilAPI e IBGE), via servidor.
// Lição: um componente pequeno com 3 buscas independentes, cada uma com seu estado.

export default function PublicLookup() {
    const [cep, setCep] = useState('');
    const [address, setAddress] = useState(null);

    const [cnpj, setCnpj] = useState('');
    const [company, setCompany] = useState(null);

    const [uf, setUf] = useState('35');
    const [cities, setCities] = useState([]);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Função genérica: recebe a URL, mostra "carregando" e trata erro em um lugar só.
    async function run(url, onOk) {
        setLoading(true);
        setError('');
        try {
            onOk(await getJson(url));
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h2>Consultas públicas (grátis)</h2>
            <p className="hint">Dados vindos da BrasilAPI e do IBGE. Não precisam de chave.</p>
            {error && <p className="error">{error}</p>}
            <section className="block">
                <h3>CEP -> Endereço</h3>
                <input value={cep} onChange={(e) => setCep(e.target.value)} placeholder="01310-100" />
                <button disabled={loading} onClick={() => run(`/api/public/cep/${cep}`, setAddress)}>Buscar</button>
                {address && (
                    <p>{address.street}, {address.neighbourhood} - {address.city}/{address.state} (CEP) {address.cep}</p>
                )}
            </section>

            <section className="block">
                <h3>CNPJ - Empresa</h3>
                <input value={cnpj} onChange={(e) => setCnpj(e.target.value)} placeholder="00.000.000/0001-91" />
                <button disabled={loading} onClick={() => run(`/api/public/cnpj/${cnpj}`, setCompany)}>Buscar</button>
                {company && (
                    <ul>
                        <li>Razão Social: {company.legalName}</li>
                        <li>Nome Fantasia: {company.tradeName || '-'}</li>
                        <li>Situação: {company.status}</li>
                        <li>Atividade: {company.mainActivity}</li>
                        <li>Cidade: {company.city}/{company.state}</li>
                    </ul>
                )}
            </section>

            <section className="block">
                <h3>Municípios de um Estado (IBGE)</h3>
                <select value={uf} onChange={(e) => setUf(e.target.value)}>
                    <option value="35">São Paulo</option>
                    <option value="33">Rio de Janeiro</option>
                    <option value="31">Minas Gerais</option>
                    <option value="53">Distrito Federal</option>
                </select>
                <button disabled={loading} onClick={() => run(`/api/public/municipios/${uf}`, setCities)}>Listar</button>
                {cities.length > 0 && <p>{cities.length} Municípios: {cities.slice(0, 8).map((c) => c.name).join(', ')}...</p>}
            </section>
        </div>
    );
}