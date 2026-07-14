const pool = require("../database/database_mysql");

async function getAll() {
    try {
        const [rows] = await pool.query("SELECT * FROM usuario");
        return rows;
    } catch (err) {
        console.log(err);
    }
}

async function getById(id) {
    try {
        const [rows] = await pool.query("SELECT * FROM usuario WHERE id = ?",
            [id]
        );
        return rows[0];
    } catch (err) {
        console.log(err);
    }
}

async function getByDocumento(cpf) {
    try {
        const [rows] = await pool.query("SELECT * FROM usuario WHERE cpf = ?",
            [cpf]
        );
        return rows[0];
    } catch (err) {
        console.log(err);
    }
}

async function create(Usuario) {
    try {
        const [result] = await pool.query("INSERT INTO usuario (nome, cpf, cargo, senha) VALUES (?, ?, ?, ?)",
            [Usuario.nome, Usuario.cpf, Usuario.cargo, Usuario.senha]
        );
        return {
            id: result.insertId
        };
    } catch (err) {
        console.log(err);
    }
}

async function update(id, Usuario) {
    try {
        const [result] = await pool.query("UPDATE usuario SET nome = ?, cpf = ?, cargo = ?, senha = ? WHERE id = ?",
            [Usuario.nome, Usuario.cpf, Usuario.cargo, Usuario.senha, id]
        );
        if (result.affectedRows === 0) {
            return null;
        }
        return {
            atualizado: true
        };
    } catch (err) {
        console.log(err);
    }
}

async function remove(id) {
    try {
        const [result] = await pool.query("DELETE FROM usuario WHERE id = ?",
            [id]
        );
        if (result.affectedRows === 0) {
            return null;
        }
        return {
            deletado: true
        };
    } catch (err) {
        console.log(err);
    }
}

module.exports = { getAll, getById, getByDocumento, create, update, remove };
