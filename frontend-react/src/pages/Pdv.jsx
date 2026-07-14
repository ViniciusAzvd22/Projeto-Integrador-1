import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import ProdutoResultado from '../components/ProdutoResultado';
import CarrinhoItem from '../components/CarrinhoItem';
import { listarProdutos } from '../services/produtoService';
import { criarVenda } from '../services/vendaService';
import { registrarVenda } from '../services/vendasStore';
import { listarClientes } from '../services/clienteService';
import { listarUsuarios } from '../services/usuarioService';
import './Pdv.css';

export default function Pdv() {
  const [codigo, setCodigo] = useState('');
  const [buscaNome, setBuscaNome] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [clientesDisponiveis, setClientesDisponiveis] = useState([]);
  const [vendedoresDisponiveis, setVendedoresDisponiveis] = useState([]);
  const [vendedorId, setVendedorId] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [descontoGeral, setDescontoGeral] = useState(0);
  const [finalizando, setFinalizando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    listarProdutos()
      .then((dados) => {
        setProdutos(Array.isArray(dados) ? dados : []);
        setErro(null);
      })
      .catch(() => {
        setProdutos([]);
        setErro('Não foi possível carregar os produtos para o PDV.');
      });

    listarClientes()
      .then((dados) => setClientesDisponiveis(dados || []))
      .catch(() => {});

    listarUsuarios()
      .then((dados) => setVendedoresDisponiveis(dados || []))
      .catch(() => {});
  }, []);

  const produtosFiltrados = useMemo(() => {
    const termo = buscaNome.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((p) =>
      [p.nome, p.marca, p.setor, p.referencia].filter(Boolean).some((c) => c.toLowerCase().includes(termo))
    );
  }, [produtos, buscaNome]);

  const adicionarAoCarrinho = (produto) => {
    const estoqueDisponivel = Number(produto.estoque || 0);
    const jaNoCarrinho = carrinho.find((i) => i.id === produto.id);
    const quantidadeAtual = jaNoCarrinho ? jaNoCarrinho.quantidade : 0;

    if (quantidadeAtual + 1 > estoqueDisponivel) {
      alert(`Estoque insuficiente para ${produto.nome}. Disponível: ${estoqueDisponivel}`);
      return;
    }

    setCarrinho((prev) => {
      const existente = prev.find((i) => i.id === produto.id);
      if (existente) {
        return prev.map((i) =>
          i.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i
        );
      }
      return [...prev, { ...produto, quantidade: 1, desconto: 0 }];
    });
  };

  const alterarQtd = (id, novaQtd) => {
    if (novaQtd < 1) return;
    const itemAtual = carrinho.find((i) => i.id === id);
    const estoqueDisponivel = Number(itemAtual?.estoque || 0);

    if (novaQtd > estoqueDisponivel) {
      alert(`Estoque insuficiente. Disponível: ${estoqueDisponivel}`);
      return;
    }

    setCarrinho((prev) => prev.map((i) => (i.id === id ? { ...i, quantidade: novaQtd } : i)));
  };

  const alterarDesconto = (id, valor) => {
    setCarrinho((prev) => prev.map((i) => (i.id === id ? { ...i, desconto: valor } : i)));
  };

  const removerItem = (id) => {
    setCarrinho((prev) => prev.filter((i) => i.id !== id));
  };

  const limparCarrinho = () => {
    setCarrinho([]);
    setDescontoGeral(0);
  };

  const subtotal = useMemo(
    () => carrinho.reduce((acc, i) => acc + (i.preco_venda - i.desconto) * i.quantidade, 0),
    [carrinho]
  );

  const total = Math.max(subtotal - descontoGeral, 0);

  const handleBuscarCodigo = (e) => {
    e.preventDefault();
    const encontrado = produtos.find((p) => String(p.cod_barras) === codigo.trim());
    if (encontrado) {
      adicionarAoCarrinho(encontrado);
      setCodigo('');
    }
  };

  const handleFinalizarVenda = async () => {
    if (!vendedorId || !clienteId) {
      alert('Selecione Vendedor e Cliente antes de finalizar a venda.');
      return;
    }
    if (carrinho.length === 0) {
      alert('Adicione ao menos um item ao carrinho.');
      return;
    }

    const estoqueInvalido = carrinho.some((item) => {
      const estoqueDisponivel = Number(item.estoque || 0);
      return item.quantidade > estoqueDisponivel;
    });

    if (estoqueInvalido) {
      alert('Há itens no carrinho com quantidade maior que o estoque disponível.');
      return;
    }

    setFinalizando(true);
    const itensVenda = carrinho.map((i) => ({
      produto_id: i.id,
      nome: i.nome,
      quantidade: i.quantidade,
      preco_unitario: Number(i.preco_venda || 0),
      desconto: Number(i.desconto || 0),
    }));

    const vendSel = vendedoresDisponiveis.find(v => String(v.id) === String(vendedorId));
    const cliSel = clientesDisponiveis.find(c => String(c.id) === String(clienteId));
    const vendedorNome = vendSel ? vendSel.nome : 'Vendedor';
    const clienteNome = cliSel ? cliSel.nome : 'Cliente';

    registrarVenda({ vendedor: vendedorNome, cliente: clienteNome, itens: itensVenda, total });

    try {
      const resposta = await criarVenda({
        cliente_id: parseInt(clienteId),
        usuario_id: parseInt(vendedorId),
        vendedor: vendedorNome,
        cliente: clienteNome,
        desconto: Number(descontoGeral || 0),
        total: Number(total || 0),
        subtotal: Number(subtotal || 0),
        itens: itensVenda,
      });

      if (resposta?.sucesso || resposta?.id) {
        alert('Venda finalizada com sucesso!');
      } else {
        throw new Error('Resposta inesperada da API');
      }
    } catch (err) {
      console.error(err);
      alert('Não foi possível salvar a venda no backend. A venda foi registrada localmente para visualização.');
    } finally {
      limparCarrinho();
      setVendedorId('');
      setClienteId('');
      setFinalizando(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar active="pdv" />

      <main className="pdv">
        <div className="pdv__coluna-produtos">
          <h1 className="pdv__titulo">
            <span className="pdv__titulo-icone">|||||||</span> Adicionar Produto
          </h1>

          <form className="pdv__busca-codigo" onSubmit={handleBuscarCodigo}>
            <input
              placeholder="Digite ou escaneie o código de barras ......."
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
            <button type="submit" aria-label="Buscar por código">🔍</button>
          </form>
          <p className="pdv__dica">Use o leitor de código de barras ou digite manualmente</p>

          <div className="pdv__busca-manual-label">Busca Manual de Produtos</div>

          <div className="pdv__busca-nome">
            <span>🔍</span>
            <input
              placeholder="Digite o nome do produto, marca ou modelo de carro..."
              value={buscaNome}
              onChange={(e) => setBuscaNome(e.target.value)}
            />
          </div>

          <div className="pdv__lista-produtos">
            {erro && <p className="pdv__carrinho-vazio">{erro}</p>}
            {!erro && produtosFiltrados.map((produto) => (
              <ProdutoResultado
                key={produto.id}
                produto={produto}
                onAdicionar={adicionarAoCarrinho}
              />
            ))}
            {!erro && produtosFiltrados.length === 0 && (
              <p className="pdv__carrinho-vazio">Nenhum produto disponível no momento.</p>
            )}
          </div>

          <div className="pdv__carrinho-header">
            🛒 Carrinho ({carrinho.length} {carrinho.length === 1 ? 'item' : 'itens'})
          </div>

          <div className="pdv__carrinho-lista">
            {carrinho.length === 0 && (
              <p className="pdv__carrinho-vazio">Nenhum item adicionado ainda.</p>
            )}
            {carrinho.map((item) => (
              <CarrinhoItem
                key={item.id}
                item={item}
                onAlterarQtd={alterarQtd}
                onAlterarDesconto={alterarDesconto}
                onRemover={removerItem}
              />
            ))}
          </div>
        </div>

        <aside className="pdv__coluna-venda">
          <div className="pdv__card">
            <div className="pdv__card-titulo">Informações da Venda</div>

            <label className="pdv__campo">
              <span>Vendedor *</span>
              <select
                value={vendedorId}
                onChange={(e) => setVendedorId(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}
              >
                <option value="">Selecione um Vendedor</option>
                {vendedoresDisponiveis.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nome} ({v.cargo})
                  </option>
                ))}
              </select>
            </label>

            <label className="pdv__campo">
              <span>Cliente *</span>
              <select
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}
              >
                <option value="">Selecione um Cliente</option>
                {clientesDisponiveis.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} - {c.cpf || c.documento}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="pdv__card">
            <div className="pdv__card-titulo">Resumo</div>

            <div className="pdv__resumo-linha">
              <span>Sub-Total</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>

            <label className="pdv__campo">
              <span>Desconto adicional (R$)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={descontoGeral}
                onChange={(e) => setDescontoGeral(Number(e.target.value) || 0)}
              />
            </label>

            <div className="pdv__resumo-total">
              <span>TOTAL</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            className="pdv__btn-finalizar"
            onClick={handleFinalizarVenda}
            disabled={finalizando}
          >
            ✓ {finalizando ? 'Finalizando...' : 'Finalizar Venda'}
          </button>

          <button type="button" className="pdv__btn-limpar" onClick={limparCarrinho}>
            Limpar Carrinho
          </button>
        </aside>
      </main>
    </div>
  );
}
