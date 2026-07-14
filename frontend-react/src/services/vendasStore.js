const STORAGE_KEY = 'roberio_vendas_registradas';
const EVENTO_ATUALIZACAO = 'roberio-vendas-atualizadas';

function lerVendas() {
  try {
    const bruto = localStorage.getItem(STORAGE_KEY);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

function salvarVendas(vendas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vendas));
  window.dispatchEvent(new Event(EVENTO_ATUALIZACAO));
}

// Chamado pelo PDV assim que uma venda é finalizada (independente da API responder ou não)
export function registrarVenda({ vendedor, cliente, itens, total }) {
  const vendas = lerVendas();
  const numero = String(vendas.length + 1).padStart(3, '0');
  const nova = {
    id: Date.now(),
    numero,
    vendedor,
    cliente,
    itens,
    total,
    dataISO: new Date().toISOString(),
  };
  salvarVendas([nova, ...vendas]);
  return nova;
}

export function obterVendas() {
  return lerVendas();
}

export function obterResumoHoje() {
  const hojeStr = new Date().toDateString();
  const vendasHoje = lerVendas().filter((v) => new Date(v.dataISO).toDateString() === hojeStr);

  const totalItensVendidos = vendasHoje.reduce(
    (acc, v) => acc + v.itens.reduce((soma, item) => soma + item.quantidade, 0),
    0
  );
  const faturamentoHoje = vendasHoje.reduce((acc, v) => acc + v.total, 0);

  return { vendasHoje: totalItensVendidos, faturamentoHoje };
}

export function assinarAtualizacoes(callback) {
  window.addEventListener(EVENTO_ATUALIZACAO, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENTO_ATUALIZACAO, callback);
    window.removeEventListener('storage', callback);
  };
}
