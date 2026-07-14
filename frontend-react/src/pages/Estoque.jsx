import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import ProdutoModal from '../components/ProdutoModal';
import Paginacao from '../components/Paginacao';
import { listarProdutos, criarProduto, atualizarProduto, deletarProduto } from '../services/produtoService';
import './Estoque.css';

const ITENS_POR_PAGINA = 8;

export default function Estoque() {
  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [modalAberto, setModalAberto] = useState(false);
  const [produtoParaEditar, setProdutoParaEditar] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await listarProdutos();
      setProdutos(Array.isArray(dados) ? dados : []);
    } catch (err) {
      console.error('Erro ao carregar produtos:', err);
      setProdutos([]);
      setErro('Não foi possível carregar o estoque. Verifique se o backend está disponível.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((p) =>
      [p.nome, p.referencia, p.cod_barras, p.marca]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(termo))
    );
  }, [produtos, busca]);

  const totalPaginas = Math.max(1, Math.ceil(produtosFiltrados.length / ITENS_POR_PAGINA));
  const produtosPagina = produtosFiltrados.slice(
    (pagina - 1) * ITENS_POR_PAGINA,
    pagina * ITENS_POR_PAGINA
  );

  const handleBuscar = (valor) => {
    setBusca(valor);
    setPagina(1);
  };

  const handleSalvar = async (form) => {
    setSalvando(true);
    try {
      if (produtoParaEditar) {
        await atualizarProduto(produtoParaEditar.id, form);
      } else {
        await criarProduto(form);
      }
      setModalAberto(false);
      setProdutoParaEditar(null);
      await carregar();
    } catch (err) {
      console.error(err);
      alert('Não foi possível salvar o produto. Confira se os campos estão corretos.');
    } finally {
      setSalvando(false);
    }
  };

  const handleEditarClick = (produto) => {
    setProdutoParaEditar(produto);
    setModalAberto(true);
  };

  const handleNovoClick = () => {
    setProdutoParaEditar(null);
    setModalAberto(true);
  };

  const handleDeletarClick = async (id, nome) => {
    if (!window.confirm(`Tem certeza que deseja deletar o produto "${nome}"?`)) return;
    try {
      await deletarProduto(id);
      await carregar();
    } catch (err) {
      console.error(err);
      alert('Erro ao deletar o produto.');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar active="estoque" />

      <main className="estoque">
        <div className="estoque__header">
          <div>
            <h1>Gestão de Estoque</h1>
            <p>Cadastre e gerencie seus produtos</p>
          </div>
          <button className="btn btn--primary" onClick={handleNovoClick}>
            + Novo
          </button>
        </div>

        <div className="search-bar">
          <span className="search-bar__icone">🔍</span>
          <input
            placeholder="Pesquise por peça, veículo ou referência"
            value={busca}
            onChange={(e) => handleBuscar(e.target.value)}
          />
          <button type="button">🔍 Buscar</button>
        </div>

        <div className="estoque__tabela-wrap">
          {erro && <p className="estoque__vazio" role="alert">{erro}</p>}

          <table className="estoque__tabela">
            <thead>
              <tr>
                <th>Referência</th>
                <th>Descrição</th>
                <th>Cód.Barra</th>
                <th>Marca</th>
                <th>Qtd.</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtosPagina.map((produto) => (
                <tr key={produto.id}>
                  <td>{produto.referencia}</td>
                  <td>{produto.nome}</td>
                  <td>{produto.cod_barras}</td>
                  <td className="estoque__marca">{produto.marca}</td>
                  <td className="estoque__quantidade"><strong>{produto.estoque}</strong></td>
                  <td>
                    <button
                      className="estoque__editar"
                      type="button"
                      aria-label="Editar"
                      onClick={() => handleEditarClick(produto)}
                    >
                      ✎
                    </button>
                    <button
                      className="estoque__deletar"
                      type="button"
                      aria-label="Deletar"
                      onClick={() => handleDeletarClick(produto.id, produto.nome)}
                      style={{
                        marginLeft: '8px',
                        background: 'none',
                        border: 'none',
                        color: '#dc3545',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!carregando && produtosPagina.length === 0 && !erro && (
            <p className="estoque__vazio">Nenhum produto encontrado.</p>
          )}
        </div>

        <Paginacao pagina={pagina} totalPaginas={totalPaginas} onMudarPagina={setPagina} />
      </main>

      {modalAberto && (
        <ProdutoModal
          onClose={() => {
            setModalAberto(false);
            setProdutoParaEditar(null);
          }}
          onSalvar={handleSalvar}
          salvando={salvando}
          produtoParaEditar={produtoParaEditar}
        />
      )}
    </div>
  );
}
