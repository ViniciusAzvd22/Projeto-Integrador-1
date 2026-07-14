import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import './Vendas.css';
import { listarVendas } from '../services/vendaService';

export default function Vendas() {
  const [vendas, setVendas] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    setCarregando(true);
    listarVendas()
      .then((dados) => setVendas(Array.isArray(dados) ? dados : []))
      .catch((e) => { console.error(e); setVendas([]); })
      .finally(() => setCarregando(false));
  }, []);

  const vendasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return vendas;
    return vendas.filter((v) => {
      return [v.cliente, v.vendedor, String(v.id)].filter(Boolean).some((c) => String(c).toLowerCase().includes(termo));
    });
  }, [vendas, busca]);

  return (
    <div className="app-shell">
      <Sidebar active="vendas" />

      <main className="vendas">
        <header className="vendas__header">
          <div>
            <h1>Histórico De Vendas</h1>
            <p className="vendas__sub">Consulte vendas e orçamentos realizados</p>
          </div>
        </header>

        <section className="vendas__filtros">
          <div className="vendas__cards">
            <div className="vendas__card"><div className="vendas__card-titulo">Total</div><div className="vendas__card-valor">{vendas.length}</div></div>
            <div className="vendas__card"><div className="vendas__card-titulo">Finalizadas</div><div className="vendas__card-valor">{vendas.filter(v=>v.status==='finalizada').length}</div></div>
            <div className="vendas__card"><div className="vendas__card-titulo">Orçamento</div><div className="vendas__card-valor">{vendas.filter(v=>v.status==='orcamento').length}</div></div>
            <div className="vendas__card"><div className="vendas__card-titulo">Faturamento</div><div className="vendas__card-valor">R$ {vendas.reduce((s, v) => s + (Number(v.total) || 0), 0).toFixed(2)}</div></div>
          </div>

          <div className="vendas__search">
            <input placeholder="Procure por nome, CPF ou Vendedor ....." value={busca} onChange={(e)=>setBusca(e.target.value)} />
            <button type="button">🔍 Buscar</button>
          </div>
        </section>

        <section className="vendas__lista">
          {carregando && <p className="vendas__estado">Carregando vendas...</p>}
          {!carregando && vendasFiltradas.length === 0 && <p className="vendas__estado">Nenhuma venda encontrada.</p>}

          <div className="vendas__cards-lista">
            {vendasFiltradas.map((v) => (
              <article key={v.id} className="vendas__item">
                <header className="vendas__item-top">
                  <div className="vendas__numero">#{String(v.id).padStart(3, '0')}</div>
                  <div className={`vendas__badge ${v.status==='finalizada' ? 'badge--verde' : 'badge--cinza'}`}>{v.status}</div>
                </header>

                <div className="vendas__item-body">
                  <div>
                    <div className="vendas__rotulo">Cliente</div>
                    <div className="vendas__valor">{v.cliente}</div>
                  </div>

                  <div>
                    <div className="vendas__rotulo">Vendedor</div>
                    <div className="vendas__valor">{v.vendedor}</div>
                  </div>

                  <div>
                    <div className="vendas__rotulo">Data</div>
                    <div className="vendas__valor">{new Date(v.created_at).toLocaleString()}</div>
                  </div>

                  <div className="vendas__meta">
                    <div className="vendas__rotulo">Itens</div>
                    <div className="vendas__valor">{(v.itens||[]).length} itens</div>
                  </div>
                </div>

                <footer className="vendas__item-footer">
                  <div>
                    <div className="vendas__rotulo">Sub-Total</div>
                    <div className="vendas__total">R$ {(Number(v.subtotal)||0).toFixed(2)}</div>
                  </div>

                  <div>
                    <div className="vendas__rotulo">Desconto</div>
                    <div className="vendas__desconto">R$ -{(Number(v.desconto)||0).toFixed(2)}</div>
                  </div>

                  <div>
                    <div className="vendas__rotulo">Total</div>
                    <div className="vendas__total final">R$ {(Number(v.total)||0).toFixed(2)}</div>
                  </div>

                  <div className="vendas__acoes">
                    <button className="vendas__btn">VER</button>
                    <button className="vendas__btn vendas__btn--ghost">PDF</button>
                  </div>
                </footer>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
