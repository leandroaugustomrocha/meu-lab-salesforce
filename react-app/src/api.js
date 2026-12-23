// Função única para falar com o servidor (/api). Usada por todas as telas.

export async function getJson(url, options){
    const res = await fetch(url, options);
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || `Erro HTTP ${res.status}`);
    return data;
}