const ClienteModel = require("../models/Cliente");

async function getAll(req, res) {
    try {
        const clientes = await ClienteModel.getAll();
        res.status(200).json(clientes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao acessar clientes" });
    }
}

async function getById(req, res) {
    try {
        const cliente = await ClienteModel.getById(req.params.id);

        if (!cliente) {
            return res.status(404).json({ erro: "Cliente não encontrado" });
        }

        res.status(200).json(cliente);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao buscar cliente" });
    }
}

async function getByCpf(req, res) {
    try {
        const cliente = await ClienteModel.getByCpf(req.params.cpf);

        if (!cliente) {
            return res.status(404).json({ erro: "Cliente não encontrado" });
        }

        res.status(200).json(cliente);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao buscar cliente" });
    }
}

async function create(req, res) {
    try {
        const result = await ClienteModel.create(req.body);
        res.status(201).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao salvar cliente" });
    }
}

async function update(req, res) {
    try {
        const result = await ClienteModel.update(req.params.id, req.body);

        if (!result) {
            return res.status(404).json({ erro: "Cliente não encontrado" });
        }

        res.status(200).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao atualizar cliente" });
    }
}

async function remove(req, res) {
    try {
        const result = await ClienteModel.remove(req.params.id);

        if (!result) {
            return res.status(404).json({ erro: "Cliente não encontrado" });
        }

        res.status(200).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ erro: "Erro ao deletar cliente" });
    }
}

module.exports = {
    getAll,
    getById,
    getByCpf,
    create,
    update,
    remove
};