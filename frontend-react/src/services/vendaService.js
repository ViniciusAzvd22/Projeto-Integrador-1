import api from './api';

export const criarVenda = (venda) =>
  api.post('/vendas', venda).then((res) => res.data);

export const listarVendas = () =>
  api.get('/vendas').then((res) => res.data);
