import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar';
import ClienteCard from '../components/ClienteCard';
import ClienteModal from '../components/ClienteModal';
import { listarClientes, criarCliente } from '../services/clienteService';
import './Clientes.css';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await listarClientes();
      setClientes(dados || []);
    } catch (err) {
      console.error(err);
      setErro('Não foi possível carregar os clientes. Verifique se o backend está rodando na porta 6710.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const handleSalvar = async (form) => {
    setSalvando(true);
    try {
      await criarCliente(form);
      setModalAberto(false);
      await carregar();
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar cliente. Confira os dados e tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const clientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return clientes;
    return clientes.filter((c) =>
      [c.nome, c.cpf, c.documento, c.telefone]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo))
    );
  }, [clientes, busca]);

  return (
    <div className="app-shell">
      <Sidebar active="clientes" />

      <main className="content">
        <div className="content__header">
          <div>
            <h1>Gestão de Clientes</h1>
            <p>Cadastre e gerencie seus clientes</p>
          </div>
          <button className="btn btn--primary" onClick={() => setModalAberto(true)}>
            + Novo Cliente
          </button>
        </div>

        <div className="search-bar">
          <input
            placeholder="Buscar por nome, CPF/CNPJ ou Telefone ........."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <button type="button" aria-label="Buscar">🔍</button>
        </div>

        {carregando && <p className="content__estado">Carregando clientes...</p>}
        {erro && <p className="content__estado content__estado--erro">{erro}</p>}

        {!carregando && !erro && clientesFiltrados.length === 0 && (
          <p className="content__estado">Nenhum cliente encontrado.</p>
        )}

        <div className="cliente-grid">
          {clientesFiltrados.map((cliente) => (
            <ClienteCard key={cliente.id} cliente={cliente} />
          ))}
        </div>
      </main>

      {modalAberto && (
        <ClienteModal
          onClose={() => setModalAberto(false)}
          onSalvar={handleSalvar}
          salvando={salvando}
        />
      )}
    </div>
  );
}
