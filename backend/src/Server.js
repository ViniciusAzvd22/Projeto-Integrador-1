require("dotenv").config();
const express = require("express");
const cors = require("cors");

const usuarioRoutes = require("./routes/usuarioRoutes");
const clienteRoutes = require("./routes/clienteRoutes");
const produtoRoutes = require("./routes/produtoRoutes");
const vendaRoutes = require("./routes/vendaRoutes");
const produtoVendaRoutes = require("./routes/produtoVendaRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/usuarios", usuarioRoutes);
app.use("/clientes", clienteRoutes);
app.use("/produtos", produtoRoutes);
app.use("/vendas", vendaRoutes);
app.use("/produto-vendas", produtoVendaRoutes);

module.exports = app;