const pool = require("../database/database_mysql");

async function getAll() {
    try {
        const [rows] = await pool.query("SELECT * FROM clientes");
        return rows;
    } catch (err) {
        console.error("ERRO MYSQL:", err);
        throw err;
    }
}

async function getById(id) {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM clientes WHERE id = ?",
            [id]
        );
        return rows[0];
    } catch (err) {
        console.error("ERRO MYSQL:", err);
        throw err;
    }
}

async function getByCpf(cpf) {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM clientes WHERE cpf = ?",
            [cpf]
        );
        return rows[0];
    } catch (err) {
        console.error("ERRO MYSQL:", err);
        throw err;
    }
}

async function create(cliente) {
    const [result] = await pool.query(
        "INSERT INTO clientes (nome, cpf, email, telefone, endereco, tipo_pessoa) VALUES (?, ?, ?, ?, ?, ?)",
        [
            cliente.nome,
            cliente.cpf,
            cliente.email,
            cliente.telefone,
            cliente.endereco || '',
            cliente.tipo_pessoa || 'fisica'
        ]
    );

    const [rows] = await pool.query(
        "SELECT * FROM clientes WHERE id = ?",
        [result.insertId]
    );

    return rows[0];
}

async function update(id, cliente) {
    const [result] = await pool.query(
        "UPDATE clientes SET nome = ?, cpf = ?, email = ?, telefone = ?, endereco = ?, tipo_pessoa = ? WHERE id = ?",
        [
            cliente.nome,
            cliente.cpf,
            cliente.email,
            cliente.telefone,
            cliente.endereco || '',
            cliente.tipo_pessoa || 'fisica',
            id
        ]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return {
        atualizado: true
    };
}

async function remove(id) {
    const [result] = await pool.query(
        "DELETE FROM clientes WHERE id = ?",
        [id]
    );

    if (result.affectedRows === 0) {
        return null;
    }

    return {
        deletado: true
    };
}

module.exports = {
    getAll,
    getById,
    getByCpf,
    create,
    update,
    remove
};