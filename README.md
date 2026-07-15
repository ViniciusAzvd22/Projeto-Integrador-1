# Sistema de Vendas (PDV) — Autopeças

Sistema de gestão de vendas para autopeças, com controle de estoque, cadastro de clientes, ponto de venda (PDV) e histórico de vendas. Desenvolvido com arquitetura cliente-servidor: **frontend em React**, **backend em Node.js/Express** e **banco de dados MySQL**, totalmente containerizado com **Docker**.

---

## 📋 Funcionalidades

- **Dashboard** — visão geral do sistema
- **PDV (Ponto de Venda)** — busca de produtos por nome ou código de barras, montagem de carrinho, aplicação de desconto, seleção de cliente e vendedor, finalização de venda com baixa automática de estoque
- **Estoque** — cadastro, edição, exclusão e listagem de produtos, com controle de estoque mínimo
- **Clientes** — cadastro e listagem de clientes (pessoa física/jurídica)
- **Vendas** — histórico de vendas realizadas

---

## 🏗️ Arquitetura

```
[ React (Vite) ]  --HTTP/JSON-->  [ Express API ]  --SQL-->  [ MySQL ]
     :5173                             :6700 (interno) / :6710 (host)         :3306 (interno) / :3307 (host)
```

- **Frontend** consome a API via requisições HTTP (Axios)
- **Backend** segue padrão MVC (Model - Controller - Route), expõe endpoints REST
- **Banco de dados** relacional, com tabelas de produtos, clientes, usuários, vendas e itens de venda

---

## 📁 Estrutura do repositório

```
web/
├── docker-compose.yml          # Orquestra os 3 containers (db, backend, frontend)
├── backend/                    # API REST em Node.js + Express
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js            # Ponto de entrada — inicia o servidor
│       ├── Server.js           # Configuração do Express (middlewares e rotas)
│       ├── database/
│       │   └── database_mysql.js   # Conexão (pool) + criação automática das tabelas
│       ├── models/              # Acesso direto ao banco (queries SQL)
│       ├── controllers/         # Regras de negócio e validações
│       └── routes/              # Definição dos endpoints por recurso
└── frontend-react/              # Interface em React + Vite
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── main.jsx             # Ponto de entrada do React
        ├── App.jsx              # Rotas da aplicação (react-router-dom)
        ├── pages/                # Telas: Dashboard, Pdv, Estoque, Clientes, Vendas
        ├── components/           # Componentes reutilizáveis (Sidebar, Modais, etc.)
        └── services/             # Comunicação com a API (Axios)
```

---

## 🛠️ Tecnologias utilizadas

**Backend**
- Node.js + Express
- MySQL (via `mysql2`)
- CORS, dotenv

**Frontend**
- React 19
- Vite
- React Router DOM
- Axios

**Infraestrutura**
- Docker & Docker Compose
- MySQL 8.0

---

## 🚀 Como rodar o projeto

### Opção 1 — Com Docker (recomendado)

Pré-requisitos: [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e em execução.

```bash
# Clone o repositório
git clone https://github.com/ViniciusAzvd22/Projeto-Integrador-1.git
cd Projeto-Integrador-1

# Suba os containers (banco, backend e frontend)
docker compose up --build
```

Após subir, acesse:
- **Frontend:** http://localhost:5173
- **Backend (API):** http://localhost:6710

O banco de dados é criado automaticamente na primeira execução, com tabelas e dados de exemplo já populados (produtos, cliente padrão, usuários e vendas de exemplo).

Para parar os containers:
```bash
docker compose down
```

### Opção 2 — Sem Docker (rodando localmente)

Pré-requisitos: [Node.js](https://nodejs.org/) e [MySQL Server](https://dev.mysql.com/downloads/installer/) instalados.

**1. Configure o banco de dados**
```sql
CREATE DATABASE sistema_vendas;
```

**2. Configure as variáveis de ambiente**

Crie um arquivo `.env` dentro de `backend/`:
```env
PORT_SERVER=6700
DB_HOST=127.0.0.1
DB_USER=root
DB_PORT=3306
DB_PASSWORD=
DB_DATABASE=sistema_vendas
```

Crie um arquivo `.env` dentro de `frontend-react/`:
```env
VITE_API_URL=http://localhost:6700
```

**3. Rode o backend**
```bash
cd backend
npm install
npm start
```

**4. Rode o frontend** (em outro terminal)
```bash
cd frontend-react
npm install
npm run dev
```

**5. Acesse** http://localhost:5173

---

## 🗄️ Modelo de dados

| Tabela          | Descrição                                                   |
|------------------|--------------------------------------------------------------|
| `usuario`        | Usuários do sistema (vendedores/gerentes)                    |
| `clientes`       | Cadastro de clientes                                          |
| `produto`        | Catálogo de produtos, com preço de compra/venda e estoque    |
| `vendas`         | Cabeçalho de cada venda (cliente, vendedor, total, pagamento) |
| `venda_itens`    | Itens de cada venda, ligando produtos às vendas               |

As tabelas são criadas automaticamente pelo backend na primeira inicialização (`CREATE TABLE IF NOT EXISTS`), sem necessidade de rodar scripts SQL manualmente.

---

## 🔌 Principais endpoints da API

| Método | Rota                              | Descrição                          |
|--------|-------------------------------------|-------------------------------------|
| GET    | `/produtos`                         | Lista todos os produtos             |
| GET    | `/produtos/:id`                     | Busca produto por ID                |
| GET    | `/produtos/cod-barras/:cod_barras`  | Busca produto por código de barras  |
| POST   | `/produtos`                         | Cria um novo produto                |
| PUT    | `/produtos/:id`                     | Atualiza um produto                 |
| DELETE | `/produtos/:id`                     | Remove um produto                   |
| GET    | `/clientes`                         | Lista clientes                      |
| POST   | `/clientes`                         | Cria um novo cliente                |
| GET    | `/vendas`                           | Lista vendas                        |
| POST   | `/vendas`                           | Cria uma nova venda                 |
| GET    | `/usuarios`                         | Lista usuários                      |

---

## ⚠️ Observações

- As credenciais do banco no `docker-compose.yml` são padrão para ambiente de **desenvolvimento local**. Não utilize essas credenciais em produção.
- Os arquivos `.env` de cada serviço não estão versionados no repositório (estão no `.gitignore`) — configure-os manualmente conforme os exemplos acima ao rodar sem Docker.

---

## 👤 Autor

Vinicius — Projeto Integrador
