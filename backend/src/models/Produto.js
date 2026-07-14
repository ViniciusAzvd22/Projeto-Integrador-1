const pool = require("../database/database_mysql");

async function getAll() {
    try {
        const [rows] = await pool.query("SELECT * FROM produto");
        return rows;
    } catch (err) {
        console.log(err);
    }
}

async function getById(id) {
    try {
        const [rows] = await pool.query("SELECT * FROM produto WHERE id = ?",
            [id]
        );
        return rows[0];
    } catch (err) {
        console.log(err);
    }
}

async function getByCodBarras(cod_barras) {
    try {
        const [rows] = await pool.query("SELECT * FROM produto WHERE cod_barras = ?",
            [cod_barras]
        );
        return rows[0];
    } catch (err) {
        console.log(err);
    }
}

async function create(Produto) {
    try {
        const [result] = await pool.query(
            "INSERT INTO produto (cod_barras, nome, setor, referencia, preco_compra, preco_venda, estoque_minimo, estoque, marca) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [Produto.cod_barras, Produto.nome, Produto.setor, Produto.referencia, Produto.preco_compra, Produto.preco_venda, Produto.estoque_minimo, Produto.estoque, Produto.marca]
        );
        return { id: result.insertId };
    } catch (err) {
        console.log(err);
    }
}

async function update(id, Produto) {
    try {
        const [result] = await pool.query(
            "UPDATE produto SET cod_barras = ?, nome = ?, setor = ?, referencia = ?, preco_compra = ?, preco_venda = ?, estoque_minimo = ?, estoque = ?, marca = ? WHERE id = ?",
            [Produto.cod_barras, Produto.nome, Produto.setor, Produto.referencia, Produto.preco_compra, Produto.preco_venda, Produto.estoque_minimo, Produto.estoque, Produto.marca, id]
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
        const [result] = await pool.query("DELETE FROM produto WHERE id = ?",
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

async function decrementarEstoque(id, quantidade) {
    try {
        const [produto] = await pool.query("SELECT estoque FROM produto WHERE id = ?", [id]);
        const estoqueAtual = Number(produto?.[0]?.estoque || 0);

        if (estoqueAtual < quantidade) {
            return { atualizado: false, motivo: 'estoque_insuficiente' };
        }

        const [result] = await pool.query(
            "UPDATE produto SET estoque = estoque - ? WHERE id = ?",
            [quantidade, id]
        );

        if (result.affectedRows === 0) {
            return { atualizado: false, motivo: 'produto_nao_encontrado' };
        }

        return { atualizado: true };
    } catch (err) {
        console.log(err);
        return { atualizado: false, motivo: 'erro_sql' };
    }
}

module.exports = { getAll, getById, getByCodBarras, create, update, remove, decrementarEstoque };
