import axios from 'axios';

// Ajuste caso a porta do backend mude (ver PORT_SERVER no .env do backend)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:6710',
});

export default api;
