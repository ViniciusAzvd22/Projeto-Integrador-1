const ProdutoModel = require("../models/Produto");

async function getAll(req, res) {
    try {
        const produtos = await ProdutoModel.getAll();
        res.status(200).json(produtos);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao acessar produtos" });
    }
}

async function getById(req, res) {
    try {
        const id = req.params.id;
        const produto = await ProdutoModel.getById(id);
        if (!produto) {
            return res.status(404).json({ erro: "Produto nao encontrado" });
        }
        res.status(200).json(produto);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao buscar produto" });
    }
}

async function getByCodBarras(req, res) {
    try {
        const cod_barras = req.params.cod_barras;
        const produto = await ProdutoModel.getByCodBarras(cod_barras);
        if (!produto) {
            return res.status(404).json({ erro: "Produto nao encontrado" });
        }
        res.status(200).json(produto);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao buscar produto" });
    }
}

async function create(req, res) {
    try {
        const novo_produto = req.body;
        if (Number(novo_produto.estoque) < 0 || Number(novo_produto.estoque_minimo) < 0) {
            return res.status(400).json({ erro: 'Estoque e estoque mínimo não podem ser negativos' });
        }
        const result = await ProdutoModel.create(novo_produto);
        if (!result || !result.id) {
            return res.status(400).json({ erro: "Nao foi possivel criar o produto" });
        }
        // Buscar o produto criado para retornar os dados completos
        const produto = await ProdutoModel.getById(result.id);
        res.status(201).json(produto);
    } catch (err) {
        console.error("ERRO ao criar produto:", err);
        res.status(500).json({ erro: "Erro ao salvar produto" });
    }
}

async function update(req, res) {
    try {
        const id = req.params.id;
        const produto = req.body;
        if (Number(produto.estoque) < 0 || Number(produto.estoque_minimo) < 0) {
            return res.status(400).json({ erro: 'Estoque e estoque mínimo não podem ser negativos' });
        }
        const result = await ProdutoModel.update(id, produto);
        if (!result || !result.atualizado) {
            return res.status(404).json({ erro: "Nao foi possivel atualizar o produto" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao atualizar produto" });
    }
}

async function remove(req, res) {
    try {
        const id = req.params.id;
        const result = await ProdutoModel.remove(id);
        if (!result || !result.deletado) {
            return res.status(404).json({ erro: "Nao foi possivel deletar o produto" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao deletar produto" });
    }
}

module.exports = { getAll, getById, getByCodBarras, create, update, remove };
