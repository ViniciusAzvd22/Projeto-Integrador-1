import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { listarProdutos } from '../services/produtoService';
import { listarVendas } from '../services/vendaService';
import { assinarAtualizacoes, obterVendas } from '../services/vendasStore';
import './Dashboard.css';

const gerarNotaFiscalPDF = (venda) => {
  const numero = String(venda.numero || venda.id || '').padStart(3, '0');
  const data = new Date(venda.dataISO || Date.now()).toLocaleString('pt-BR');
  const itens = (venda.itens || []).map((item) => {
    const quantidade = Number(item.quantidade || 1);
    const valorUnitario = Number(item.preco_venda || item.preco_unitario || 0);
    const subtotal = valorUnitario * quantidade;
    return {
      nome: item.nome || 'Produto',
      quantidade,
      valorUnitario,
      subtotal,
    };
  });
  const total = itens.reduce((acc, item) => acc + item.subtotal, 0);

  const html = `
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>Nota Fiscal ${numero}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; padding: 24px; }
          .nf { max-width: 700px; margin: 0 auto; border: 2px solid #111; padding: 24px; }
          .header { text-align: center; margin-bottom: 16px; }
          .header h1 { margin: 0 0 6px; font-size: 24px; }
          .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th, td { border-bottom: 1px solid #ccc; padding: 8px 4px; text-align: left; }
          th { background: #f5f5f5; }
          .total { text-align: right; margin-top: 16px; font-size: 18px; font-weight: bold; }
          .footer { margin-top: 20px; font-size: 12px; text-align: center; }
          @media print { body { padding: 0; } .nf { border: none; } }
        </style>
      </head>
      <body>
        <div class="nf">
          <div class="header">
            <h1>NOTA FISCAL</h1>
            <div>Empresa: Auto Peças Sistema</div>
          </div>
          <div class="meta">
            <div><strong>Número:</strong> ${numero}</div>
            <div><strong>Data:</strong> ${data}</div>
            <div><strong>Cliente:</strong> ${venda.cliente || 'Consumidor Padrão'}</div>
            <div><strong>Vendedor:</strong> ${venda.vendedor || 'Sistema'}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Qtd.</th>
                <th>Valor Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itens.map((item) => `
                <tr>
                  <td>${item.nome}</td>
                  <td>${item.quantidade}</td>
                  <td>R$ ${item.valorUnitario.toFixed(2)}</td>
                  <td>R$ ${item.subtotal.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total">TOTAL: R$ ${Number(total || venda.total || 0).toFixed(2)}</div>
          <div class="footer">Obrigado por comprar conosco!<br />Impressão gerada pelo sistema.</div>
        </div>
      </body>
    </html>
  `;

  const janela = window.open('', '_blank', 'width=800,height=900');
  if (!janela) {
    alert('Permita pop-ups para visualizar a nota fiscal.');
    return;
  }

  janela.document.write(html);
  janela.document.close();
  janela.focus();
};

export default function Dashboard() {
  const [resumo, setResumo] = useState({ vendasHoje: 0, faturamentoHoje: 0 });
  const [vendasRecentes, setVendasRecentes] = useState([]);
  const [estoqueTotal, setEstoqueTotal] = useState(0);
  const [produtosBaixoEstoque, setProdutosBaixoEstoque] = useState([]);

  const carregarVendas = async () => {
    try {
      const vendasApi = await listarVendas().catch(() => []);
      const vendasLocais = obterVendas();
      const todasVendas = [
        ...(Array.isArray(vendasLocais) ? vendasLocais : []),
        ...(Array.isArray(vendasApi) ? vendasApi : []),
      ];

      const vendasUnicas = todasVendas.reduce((acc, venda) => {
        const chave = venda.id ?? `${venda.dataISO || venda.created_at || ''}-${venda.total || 0}`;
        if (!acc.some((item) => item.id === chave)) {
          acc.push({ ...venda, id: chave });
        }
        return acc;
      }, []);

      const hojeStr = new Date().toDateString();
      const vendasHoje = vendasUnicas.filter((v) => {
        const data = new Date(v.created_at || v.dataISO || v.data);
        return !Number.isNaN(data.getTime()) && data.toDateString() === hojeStr;
      });

      const totalVendasHoje = vendasHoje.length;

      const totalItensVendidos = vendasHoje.reduce(
        (acc, v) => acc + (v.itens || []).reduce((soma, item) => (Number(soma) || 0) + (Number(item.quantidade) || 0), 0),
        0
      );

      const faturamentoHoje = vendasHoje.reduce((acc, v) => acc + (Number(v.total) || 0), 0);

      setResumo({
        vendasHoje: totalVendasHoje,
        faturamentoHoje,
      });

      const formatadas = vendasUnicas
        .map((v) => ({
          id: v.id,
          numero: String(v.numero || v.id || '').padStart(3, '0'),
          cliente: v.cliente || 'Consumidor Padrão',
          vendedor: v.vendedor || 'Sistema',
          dataISO: v.created_at || v.dataISO || v.data,
          total: Number(v.total) || 0,
          itens: v.itens || [],
        }))
        .sort((a, b) => new Date(b.dataISO || 0).getTime() - new Date(a.dataISO || 0).getTime());

      setVendasRecentes(formatadas.slice(0, 5));
    } catch (err) {
      console.error('Erro ao carregar vendas:', err);
    }
  };

  useEffect(() => {
    carregarVendas();
    const pararEscuta = assinarAtualizacoes(() => carregarVendas());
    const intervaloVendas = setInterval(carregarVendas, 10000);
    return () => {
      pararEscuta();
      clearInterval(intervaloVendas);
    };
  }, []);

  useEffect(() => {
    const recarregarProdutos = () => {
      listarProdutos()
        .then((produtos) => {
          if (!produtos?.length) return;
          setEstoqueTotal(produtos.length);
          const baixos = produtos.filter(
            (p) => p.estoque_minimo && p.estoque !== undefined && p.estoque < p.estoque_minimo
          );
          setProdutosBaixoEstoque(baixos);
        })
        .catch((err) => {
          console.error('Erro ao carregar produtos:', err);
        });
    };
    
    // Carrega na primeira vez
    recarregarProdutos();
    
    // Recarrega a cada 10 segundos
    const intervalo = setInterval(recarregarProdutos, 10000);
    return () => clearInterval(intervalo);
  }, []);

  const formatarMoeda = (valor) =>
    valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const formatarDataHora = (iso) => {
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return 'Data indisponível';
    return `${data.toLocaleDateString('pt-BR')} às ${data.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  };

  return (
    <div className="app-shell">
      <Sidebar active="dashboard" />

      <main className="dashboard">
        <h1>Dashboard</h1>
        <p className="dashboard__subtitulo">Bem-vindo ao sistema de gestão</p>

        <div className="dashboard__cards">
          <div className="dashboard__card">
            <span className="dashboard__card-titulo">Vendas Hoje</span>
            <span className="dashboard__card-valor">{resumo.vendasHoje}</span>
            <span className="dashboard__card-nota dashboard__card-nota--verde">
              {resumo.vendasHoje} {resumo.vendasHoje === 1 ? 'venda registrada' : 'vendas registradas'}
            </span>
          </div>

          <div className="dashboard__card">
            <span className="dashboard__card-titulo">Faturamento Hoje</span>
            <span className="dashboard__card-valor">{formatarMoeda(resumo.faturamentoHoje)}</span>
            <span className="dashboard__card-nota dashboard__card-nota--azul">
              Atualizado em tempo real
            </span>
          </div>

          <div className="dashboard__card">
            <span className="dashboard__card-titulo">Estoque Total</span>
            <span className="dashboard__card-valor">{estoqueTotal}</span>
            <span className="dashboard__card-nota">{estoqueTotal} produtos cadastrados</span>
          </div>

          <div className="dashboard__card">
            <span className="dashboard__card-titulo">Estoque Baixo</span>
            <span className="dashboard__card-valor dashboard__card-valor--alerta">
              {produtosBaixoEstoque.length}
            </span>
            <span className="dashboard__card-nota">Produtos abaixo do mínimo</span>
          </div>
        </div>

        <section className="dashboard__painel dashboard__painel--alerta">
          <h2>Produtos com Estoque Baixo</h2>

          {produtosBaixoEstoque.length === 0 ? (
            <p className="dashboard__vazio">
              Nenhum produto abaixo do mínimo até agora. Assim que cadastrar o estoque mínimo dos
              produtos, eles aparecem aqui automaticamente.
            </p>
          ) : (
            <div className="dashboard__lista-baixo">
              {produtosBaixoEstoque.map((produto) => (
                <div key={produto.id} className="dashboard__item-baixo">
                  <span className="dashboard__item-baixo-nome">{produto.nome}</span>
                  <div className="dashboard__item-baixo-valores">
                    <div>
                      <span className="dashboard__item-baixo-rotulo">Estoque Atual</span>
                      <span className="dashboard__item-baixo-num dashboard__item-baixo-num--vermelho">
                        {produto.estoque}
                      </span>
                    </div>
                    <div>
                      <span className="dashboard__item-baixo-rotulo">Mínimo</span>
                      <span className="dashboard__item-baixo-num">{produto.estoque_minimo}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard__painel">
          <h2>Vendas Recentes</h2>

          {vendasRecentes.length === 0 ? (
            <p className="dashboard__vazio">
              Nenhuma venda registrada ainda. Finalize uma venda no PDV e ela aparece aqui na hora.
            </p>
          ) : (
            <div className="dashboard__lista-vendas">
              {vendasRecentes.map((venda) => {
                const totalItens = venda.itens.reduce((acc, i) => acc + i.quantidade, 0);
                return (
                  <div key={venda.id} className="dashboard__venda">
                    <div>
                      <span className="dashboard__venda-numero">#{venda.numero}</span>
                      <div className="dashboard__venda-detalhe">
                        {venda.cliente} - {venda.vendedor}
                      </div>
                      <div className="dashboard__venda-data">{formatarDataHora(venda.dataISO)}</div>
                    </div>
                    <div className="dashboard__venda-direita">
                      <span className="dashboard__venda-total">{formatarMoeda(venda.total)}</span>
                      <span className="dashboard__venda-itens">
                        {totalItens} {totalItens === 1 ? 'item' : 'itens'}
                      </span>
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => gerarNotaFiscalPDF(venda)}
                        style={{ marginTop: '8px', padding: '6px 10px', fontSize: '12px' }}
                      >
                        📄 Nota Fiscal
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
