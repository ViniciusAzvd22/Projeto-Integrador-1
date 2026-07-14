const pool = require("./src/database/database_mysql");

(async () => {
    try {
        console.log("--- USUARIOS ---");
        const [usuarios] = await pool.query("SELECT * FROM usuario");
        console.log(usuarios);

        console.log("--- CLIENTES ---");
        const [clientes] = await pool.query("SELECT * FROM clientes");
        console.log(clientes);

        console.log("--- PRODUTOS ---");
        const [produtos] = await pool.query("SELECT * FROM produto");
        console.log(produtos);

        console.log("--- VENDAS ---");
        const [vendas] = await pool.query("SELECT * FROM vendas");
        console.log(vendas);

        console.log("--- VENDA ITENS ---");
        const [itens] = await pool.query("SELECT * FROM venda_itens");
        console.log(itens);

        await pool.end();
    } catch (err) {
        console.error(err);
    }
})();
