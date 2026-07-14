const ProdutoVendaModel = require("../models/ProdutoVenda");

async function getByVenda(req, res) {
    try {
        const id_venda = req.params.id_venda;
        const itens = await ProdutoVendaModel.getByVenda(id_venda);
        res.status(200).json(itens);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao acessar itens da venda" });
    }
}

async function create(req, res) {
    try {
        const novo_item = req.body;
        const result = await ProdutoVendaModel.create(novo_item);
        if (!result || !result.criado) {
            return res.status(400).json({ erro: "Nao foi possivel adicionar o item na venda" });
        }
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao salvar item da venda" });
    }
}

async function remove(req, res) {
    try {
        const { id_venda, id_produto } = req.params;
        const result = await ProdutoVendaModel.remove(id_produto, id_venda);
        if (!result || !result.deletado) {
            return res.status(404).json({ erro: "Nao foi possivel remover o item da venda" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao remover item da venda" });
    }
}

module.exports = { getByVenda, create, remove };
