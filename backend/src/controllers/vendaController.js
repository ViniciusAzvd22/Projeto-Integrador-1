const VendaModel = require("../models/Venda");
const ProdutoVendaModel = require("../models/ProdutoVenda");
const ProdutoModel = require("../models/Produto");

async function getAll(req, res) {
    try {
        const vendas = await VendaModel.getAll();
        const vendasComItens = await Promise.all(vendas.map(async (v) => {
            const itens = await ProdutoVendaModel.getByVenda(v.id);
            // Mapear itens da venda com o nome do produto se possível
            const itensComNome = await Promise.all((itens || []).map(async (item) => {
                const prod = await ProdutoModel.getById(item.produto_id);
                return {
                    ...item,
                    nome: prod ? prod.nome : "Produto não encontrado",
                    preco_venda: item.preco_unitario
                };
            }));
            return {
                id: v.id,
                cliente_id: v.cliente_id,
                usuario_id: v.usuario_id,
                cliente: v.cliente || 'Consumidor Padrão',
                vendedor: v.vendedor || 'Sistema',
                subtotal: Number(v.subtotal),
                desconto: Number(v.desconto),
                total: Number(v.total),
                forma_pagamento: v.forma_pagamento,
                status: v.status,
                created_at: v.data_venda,
                dataISO: v.data_venda,
                itens: itensComNome
            };
        }));
        res.status(200).json(vendasComItens);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao acessar vendas" });
    }
}

async function getById(req, res) {
    try {
        const id = req.params.id;
        const venda = await VendaModel.getById(id);
        if (!venda) {
            return res.status(404).json({ erro: "Venda nao encontrada" });
        }
        const itens = await ProdutoVendaModel.getByVenda(id);
        const itensComNome = await Promise.all((itens || []).map(async (item) => {
            const prod = await ProdutoModel.getById(item.produto_id);
            return {
                ...item,
                nome: prod ? prod.nome : "Produto não encontrado",
                preco_venda: item.preco_unitario
            };
        }));
        res.status(200).json({
            ...venda,
            itens: itensComNome
        });
    } catch (err) {
        res.status(500).json({ erro: "Erro ao buscar venda" });
    }
}

async function create(req, res) {
    try {
        const { cliente_id, usuario_id, vendedor, cliente, desconto, total, itens } = req.body;
        
        // Validações básicas
        if (!itens || itens.length === 0) {
            return res.status(400).json({ erro: "Dados incompletos: itens são obrigatórios" });
        }

        // Calcula subtotal a partir dos itens
        const subtotal = itens.reduce((sum, item) => {
            return sum + ((item.preco_unitario || item.preco_venda || 0) * (item.quantidade || 0));
        }, 0);

        // Cria a venda
        const venda_data = {
            cliente_id: cliente_id || 1, // Usar ID enviado ou padrão
            usuario_id: usuario_id || 1, // Usar ID enviado ou padrão
            subtotal: subtotal,
            desconto: desconto || 0,
            total: total || (subtotal - (desconto || 0)),
            forma_pagamento: 'dinheiro'
        };

        const venda = await VendaModel.create(venda_data);
        if (!venda || !venda.id) {
            return res.status(400).json({ erro: "Não foi possível criar a venda" });
        }

        // Insere os itens da venda e atualiza o estoque
        for (const item of itens) {
            const quantidade = Number(item.quantidade || 0);
            if (!Number.isInteger(quantidade) || quantidade < 1) {
                return res.status(400).json({ erro: `Quantidade inválida para o produto ${item.produto_id}` });
            }

            const produto = await ProdutoModel.getById(item.produto_id);
            if (!produto) {
                return res.status(400).json({ erro: `Produto ${item.produto_id} não encontrado` });
            }

            if (Number(produto.estoque || 0) < quantidade) {
                return res.status(400).json({ erro: `Estoque insuficiente para o produto ${produto.nome}` });
            }

            const item_data = {
                venda_id: venda.id,
                produto_id: item.produto_id,
                quantidade,
                preco_unitario: item.preco_unitario || item.preco_venda
            };
            await ProdutoVendaModel.create(item_data);

            const estoqueAtualizado = await ProdutoModel.decrementarEstoque(item.produto_id, quantidade);
            if (!estoqueAtualizado?.atualizado) {
                return res.status(400).json({ erro: `Não foi possível atualizar o estoque do produto ${produto.nome}` });
            }
        }

        res.status(201).json({ 
            sucesso: true, 
            id: venda.id, 
            mensagem: "Venda criada com sucesso" 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao salvar venda" });
    }
}

async function update(req, res) {
    try {
        const id = req.params.id;
        const venda = req.body;
        const result = await VendaModel.update(id, venda);
        if (!result || !result.atualizado) {
            return res.status(404).json({ erro: "Nao foi possivel atualizar a venda" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao atualizar venda" });
    }
}

async function remove(req, res) {
    try {
        const id = req.params.id;
        const result = await VendaModel.remove(id);
        if (!result || !result.deletado) {
            return res.status(404).json({ erro: "Nao foi possivel deletar a venda" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao deletar venda" });
    }
}

module.exports = { getAll, getById, create, update, remove };
