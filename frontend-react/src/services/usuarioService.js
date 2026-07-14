import api from './api';

export const listarUsuarios = () =>
  api.get('/usuarios').then((res) => res.data);

export const buscarUsuarioPorDocumento = (cpf) =>
  api.get(`/usuarios/documento/${cpf}`).then((res) => res.data);
