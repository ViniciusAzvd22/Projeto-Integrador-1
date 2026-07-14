const mysql = require("mysql2/promise");

async function testDirect() {
    try {
        const connection = await mysql.createConnection({
            host: "127.0.0.1",
            user: "root",
            password: "",
            database: "sistema_vendas"
        });
        console.log("✅ Conexão direta bem-sucedida!");
        await connection.end();
    } catch (err) {
        console.error("❌ Erro na conexão direta:", err.message);
    }
}

async function testPool() {
    try {
        const pool = mysql.createPool({
            host: "127.0.0.1",
            user: "root",
            port: 3306,
            password: "",
            database: "sistema_vendas",
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        const conn = await pool.getConnection();
        console.log("✅ Pool bem-sucedido!");
        conn.release();
        await pool.end();
    } catch (err) {
        console.error("❌ Erro no pool:", err.message);
    }
}

testDirect();
testPool();
