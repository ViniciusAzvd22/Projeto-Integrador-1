const UsuarioModel = require("../models/Usuario");

async function getAll(req, res) {
    try {
        const usuarios = await UsuarioModel.getAll();
        res.status(200).json(usuarios);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao acessar usuarios" });
    }
}

async function getById(req, res) {
    try {
        const id = req.params.id;
        const usuario = await UsuarioModel.getById(id);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuario nao encontrado" });
        }
        res.status(200).json(usuario);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao acessar usuario" });
    }
}

async function getByDocumento(req, res) {
    try {
        const documento = req.params.documento;
        const usuario = await UsuarioModel.getByDocumento(documento);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuario nao encontrado" });
        }
        res.status(200).json(usuario);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao acessar usuario" });
    }
}

async function create(req, res) {
    try {
        const novo_usuario = req.body;
        const result = await UsuarioModel.create(novo_usuario);
        if (!result || !result.id) {
            return res.status(400).json({ erro: "Nao foi possivel salvar usuario" });
        }
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao salvar usuario" });
    }
}

async function update(req, res) {
    try {
        const id = req.params.id;
        const usuario = req.body;
        const result = await UsuarioModel.update(id, usuario);
        if (!result || !result.atualizado) {
            return res.status(404).json({ erro: "Nao foi possivel atualizar usuario" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao atualizar usuario" });
    }
}

async function remove(req, res) {
    try {
        const id = req.params.id;
        const result = await UsuarioModel.remove(id);
        if (!result || !result.deletado) {
            return res.status(404).json({ erro: "Nao foi possivel deletar usuario" });
        }
        res.status(200).json(result);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao deletar usuario" });
    }
}

module.exports = { getAll, getById, getByDocumento, create, update, remove };
