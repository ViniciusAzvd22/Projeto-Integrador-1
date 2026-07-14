import api from './api';

const normalizarCliente = (cliente = {}) => ({
  ...cliente,
  id: cliente.id ?? cliente._id ?? null,
  nome: cliente.nome ?? '',
  cpf: cliente.cpf ?? cliente.documento ?? '',
  documento: cliente.documento ?? cliente.cpf ?? '',
  telefone: cliente.telefone ?? '',
  endereco: cliente.endereco ?? '',
  tipo_pessoa: cliente.tipo_pessoa ?? cliente.tipo_documento ?? 'fisica',
});

export const listarClientes = () =>
  api.get('/clientes').then((res) => (Array.isArray(res.data) ? res.data.map(normalizarCliente) : []));

export const buscarCliente = (id) =>
  api.get(`/clientes/${id}`).then((res) => normalizarCliente(res.data));

export const criarCliente = (dados) => {
  return api
    .post('/clientes', dados)
    .then((res) => normalizarCliente(res.data));
};

export const atualizarCliente = (id, dados) => {
  return api
    .put(`/clientes/${id}`, dados)
    .then((res) => normalizarCliente(res.data));
};

export const removerCliente = (id) =>
  api.delete(`/clientes/${id}`).then((res) => res.data);
