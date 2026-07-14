const pool = require("../database/database_mysql");

async function getByVenda(id_venda) {
    try {
        const [rows] = await pool.query("SELECT * FROM venda_itens WHERE venda_id = ?",
            [id_venda]
        );
        return rows;
    } catch (err) {
        console.log(err);
    }
}

async function create(ProdutoVenda) {
    try {
        const [result] = await pool.query(
            "INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)",
            [ProdutoVenda.venda_id, ProdutoVenda.produto_id, ProdutoVenda.quantidade, ProdutoVenda.preco_unitario]
        );
        return { criado: result.affectedRows > 0 };
    } catch (err) {
        console.log(err);
    }
}

async function remove(id_produto, id_venda) {
    try {
        const [result] = await pool.query("DELETE FROM venda_itens WHERE produto_id = ? AND venda_id = ?",
            [id_produto, id_venda]
        );
        if (result.affectedRows === 0) {
            return null;
        }
        return { deletado: true };
    } catch (err) {
        console.log(err);
    }
}

module.exports = { getByVenda, create, remove };
