const pool = require("../database/database_mysql");

async function getAll() {
    try {
        const [rows] = await pool.query(`
            SELECT v.*, c.nome AS cliente, u.nome AS vendedor
            FROM vendas v
            LEFT JOIN clientes c ON v.cliente_id = c.id
            LEFT JOIN usuario u ON v.usuario_id = u.id
            ORDER BY v.data_venda DESC
        `);
        return rows;
    } catch (err) {
        console.log(err);
    }
}

async function getById(id) {
    try {
        const [rows] = await pool.query("SELECT * FROM vendas WHERE id = ?",
            [id]
        );
        return rows[0];
    } catch (err) {
        console.log(err);
    }
}

async function create(Venda) {
    try {
        const [result] = await pool.query(
            "INSERT INTO vendas (cliente_id, usuario_id, status, forma_pagamento, subtotal, desconto, total) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [Venda.cliente_id || 1, Venda.usuario_id || 1, 'finalizada', Venda.forma_pagamento || 'dinheiro', Venda.subtotal || 0, Venda.desconto || 0, Venda.total]
        );
        return { id: result.insertId };
    } catch (err) {
        console.log(err);
    }
}

async function update(id, Venda) {
    try {
        const [result] = await pool.query(
            "UPDATE vendas SET cliente_id = ?, usuario_id = ?, status = ?, forma_pagamento = ?, subtotal = ?, desconto = ?, total = ? WHERE id = ?",
            [Venda.cliente_id || 1, Venda.usuario_id || 1, Venda.status || 'finalizada', Venda.forma_pagamento || 'dinheiro', Venda.subtotal || 0, Venda.desconto || 0, Venda.total, id]
        );
        if (result.affectedRows === 0) {
            return null;
        }
        return { atualizado: true };
    } catch (err) {
        console.log(err);
    }
}

async function remove(id) {
    try {
        const [result] = await pool.query("DELETE FROM vendas WHERE id = ?",
            [id]
        );
        if (result.affectedRows === 0) {
            return null;
        }
        return { deletado: true };
    } catch (err) {
        console.log(err);
    }
}

module.exports = { getAll, getById, create, update, remove };
