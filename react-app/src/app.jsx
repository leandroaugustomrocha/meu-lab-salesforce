import { useEffect, useState } from 'react';
import { getJson } from './api.js';

//Lição: o React só mostra dados. Toda regra e chave fica no servidor (/api).

export default function App() {
    const [accounts, setAccounts] = useState([]);
    const [selected, setSelected] = useState(null);
    const [health, setHealth] = useState([]);
    const [summary, setSummary] = useState('');
    const [loadingAi, setLoadingAi] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        getJson('/api/accounts').then(setAccounts).catch((e) => setError(e.message));
    }, []);

    async function choose(acc) {
        setSelected(acc);
        setHealth(null);
        setSummary('');
        setError('');
        try {
            setHealth(await getJson(`/api/accounts/${acc.Id}/health`));
        } catch (e) {
            setError(e.message);
        }
    }

    async function gerarResumo() {
        setLoadingAi(true);
        setError('');
        try {
            const data = await getJson(`/api/accounts/${selected.Id}/summary`, { method: 'POST' });
            setsummary(data.summary);
        } catch (e) {
            setError(e.message);
        } finally {
            setLiadingAi(false);
        }
    }
    return (
        <main className="layout">
            <aside className="list">
                <h2>Lista</h2>
                {accounts.map((acc) => (
                    <button key={acc.Id} className={selected?.Id === acc.Id ? 'item active' : 'item'}
                        onClick={() => choose(acc)}>
                        {acc.Name}
                    </button>
                ))}
            </aside>

            <section className="card">
                {error && <p className="error">{error}</p>}
                {!selected && <p>Selecione uma conta para ver a saúde dela.</p>}

                {selected && health && (
                    <>
                        <h2>{health.accountName}</h2>
                        <p>
                            Score: <strong>{health.score}</strong> - {health.status}
                        </p>
                        <p>Oportunidades abertas: {health.openOpportunities}</p>
                        <p>Casos Abertos: {health.openCases}</p>

                        <button onClick={gerarResumo} disabled={loadingAi}>
                            {loadingAi ? 'Consultando a IA...' : 'Gerar resumo com IA'}
                        </button>

                        {summary && <p className="summary">{summary}</p>}
                    </>
                )}
            </section>
        </main>
    );
}