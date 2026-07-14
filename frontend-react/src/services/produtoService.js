import api from './api';

const normalizarProduto = (produto = {}) => ({
  ...produto,
  id: produto.id ?? produto._id ?? null,
  cod_barras: produto.cod_barras ?? produto.codigo_barras ?? produto.codigoBarras ?? '',
  referencia: produto.referencia ?? '',
  nome: produto.nome ?? '',
  marca: produto.marca ?? '',
  setor: produto.setor ?? '',
  preco_compra: Number(produto.preco_compra ?? produto.precoCompra ?? 0),
  preco_venda: Number(produto.preco_venda ?? produto.precoVenda ?? 0),
  estoque: Math.max(0, Number(produto.estoque ?? 0)),
  estoque_minimo: Math.max(0, Number(produto.estoque_minimo ?? produto.estoqueMinimo ?? 0)),
});

export const listarProdutos = () =>
  api.get('/produtos').then((res) => (Array.isArray(res.data) ? res.data.map(normalizarProduto) : []));

export const buscarProdutoPorCodigo = (codigo) =>
  api.get(`/produtos/cod-barras/${codigo}`).then((res) => normalizarProduto(res.data));

export const criarProduto = (produto) =>
  api.post('/produtos', produto).then((res) => normalizarProduto(res.data));

export const atualizarProduto = (id, produto) =>
  api.put(`/produtos/${id}`, produto).then((res) => normalizarProduto(res.data));

export const deletarProduto = (id) =>
  api.delete(`/produtos/${id}`).then((res) => res.data);
