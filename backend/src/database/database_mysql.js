const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    port: parseInt(process.env.DB_PORT) || 3306,
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

(async () => {
    try {
        const conn = await pool.getConnection();
        console.log("✅ Conectado ao MySQL");
        
        console.log("🔄 Inicializando tabelas do banco de dados...");
        
        // 1. Tabela usuario
        await conn.query(`
            CREATE TABLE IF NOT EXISTS usuario (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                cpf VARCHAR(20) NOT NULL UNIQUE,
                cargo VARCHAR(100),
                senha VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // 2. Tabela clientes
        await conn.query(`
            CREATE TABLE IF NOT EXISTS clientes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                cpf VARCHAR(20) NOT NULL UNIQUE,
                email VARCHAR(255),
                telefone VARCHAR(20),
                endereco TEXT,
                tipo_pessoa VARCHAR(20) DEFAULT 'fisica',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // 3. Tabela produto
        await conn.query(`
            CREATE TABLE IF NOT EXISTS produto (
                id INT AUTO_INCREMENT PRIMARY KEY,
                cod_barras VARCHAR(100) NOT NULL UNIQUE,
                nome VARCHAR(255) NOT NULL,
                referencia VARCHAR(100),
                marca VARCHAR(100),
                setor VARCHAR(100),
                preco_compra DECIMAL(10,2) DEFAULT 0.00,
                preco_venda DECIMAL(10,2) DEFAULT 0.00,
                estoque INT DEFAULT 0,
                estoque_minimo INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // 4. Tabela vendas
        await conn.query(`
            CREATE TABLE IF NOT EXISTS vendas (
                id INT AUTO_INCREMENT PRIMARY KEY,
                cliente_id INT,
                usuario_id INT,
                status VARCHAR(50) DEFAULT 'finalizada',
                forma_pagamento VARCHAR(50) DEFAULT 'dinheiro',
                subtotal DECIMAL(10,2) DEFAULT 0.00,
                desconto DECIMAL(10,2) DEFAULT 0.00,
                total DECIMAL(10,2) DEFAULT 0.00,
                data_venda TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
                FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE SET NULL
            )
        `);
        
        // 5. Tabela venda_itens
        await conn.query(`
            CREATE TABLE IF NOT EXISTS venda_itens (
                venda_id INT,
                produto_id INT,
                quantidade INT DEFAULT 1,
                preco_unitario DECIMAL(10,2) DEFAULT 0.00,
                PRIMARY KEY (venda_id, produto_id),
                FOREIGN KEY (venda_id) REFERENCES vendas(id) ON DELETE CASCADE,
                FOREIGN KEY (produto_id) REFERENCES produto(id) ON DELETE CASCADE
            )
        `);
        
        // Se a tabela de usuários estiver vazia, adiciona usuários iniciais
        const [usuarios] = await conn.query("SELECT COUNT(*) as count FROM usuario");
        if (usuarios[0].count === 0) {
            await conn.query("INSERT INTO usuario (nome, cpf, cargo, senha) VALUES ('Robério', '123.456.789-00', 'gerente', '123456')");
            await conn.query("INSERT INTO usuario (nome, cpf, cargo, senha) VALUES ('Vendedor Padrão', '000.000.000-00', 'vendedor', '123456')");
            console.log("🌱 Usuários padrões inseridos.");
        }
        
        // Se a tabela de clientes estiver vazia, adiciona cliente inicial
        const [clientes] = await conn.query("SELECT COUNT(*) as count FROM clientes");
        if (clientes[0].count === 0) {
            await conn.query("INSERT INTO clientes (nome, cpf, email, telefone, endereco, tipo_pessoa) VALUES ('Cliente Padrão', '000.000.000-00', 'cliente@padrao.com', '99999-9999', 'Rua Padrão, 123', 'fisica')");
            console.log("🌱 Cliente padrão inserido.");
        }

        await conn.query("UPDATE produto SET estoque = GREATEST(0, estoque) WHERE estoque < 0");
        await conn.query("UPDATE produto SET estoque_minimo = GREATEST(0, estoque_minimo) WHERE estoque_minimo < 0");

        // Se a tabela de produtos estiver vazia ou sem dados básicos, adiciona produtos iniciais
        const [produtos] = await conn.query("SELECT COUNT(*) as count FROM produto");
        if (produtos[0].count === 0) {
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890001', 'Disco de Freio Ventilado', 'REF-001', 'Fremax', 'Freios', 150.00, 215.00, 12, 2)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890002', 'Disco de Freio Ventilado B', 'REF-002', 'Fremax', 'Freios', 150.00, 215.00, 8, 2)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890003', 'Disco de Freio Ventilado C', 'REF-003', 'Fremax', 'Freios', 150.00, 215.00, 5, 2)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890004', 'Filtro de Óleo Bosch', 'REF-004', 'Bosch', 'Lubrificação', 18.50, 29.90, 15, 3)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890005', 'Pneu Michelin 185/60 R14', 'REF-005', 'Michelin', 'Pneus', 280.00, 380.00, 6, 2)");
            console.log("🌱 Produtos padrões inseridos.");
        } else {
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890001', 'Disco de Freio Ventilado', 'REF-001', 'Fremax', 'Freios', 150.00, 215.00, 12, 2) ON DUPLICATE KEY UPDATE nome = VALUES(nome), referencia = VALUES(referencia), marca = VALUES(marca), setor = VALUES(setor), preco_compra = VALUES(preco_compra), preco_venda = VALUES(preco_venda), estoque = VALUES(estoque), estoque_minimo = VALUES(estoque_minimo)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890002', 'Disco de Freio Ventilado B', 'REF-002', 'Fremax', 'Freios', 150.00, 215.00, 8, 2) ON DUPLICATE KEY UPDATE nome = VALUES(nome), referencia = VALUES(referencia), marca = VALUES(marca), setor = VALUES(setor), preco_compra = VALUES(preco_compra), preco_venda = VALUES(preco_venda), estoque = VALUES(estoque), estoque_minimo = VALUES(estoque_minimo)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890003', 'Disco de Freio Ventilado C', 'REF-003', 'Fremax', 'Freios', 150.00, 215.00, 5, 2) ON DUPLICATE KEY UPDATE nome = VALUES(nome), referencia = VALUES(referencia), marca = VALUES(marca), setor = VALUES(setor), preco_compra = VALUES(preco_compra), preco_venda = VALUES(preco_venda), estoque = VALUES(estoque), estoque_minimo = VALUES(estoque_minimo)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890004', 'Filtro de Óleo Bosch', 'REF-004', 'Bosch', 'Lubrificação', 18.50, 29.90, 15, 3) ON DUPLICATE KEY UPDATE nome = VALUES(nome), referencia = VALUES(referencia), marca = VALUES(marca), setor = VALUES(setor), preco_compra = VALUES(preco_compra), preco_venda = VALUES(preco_venda), estoque = VALUES(estoque), estoque_minimo = VALUES(estoque_minimo)");
            await conn.query("INSERT INTO produto (cod_barras, nome, referencia, marca, setor, preco_compra, preco_venda, estoque, estoque_minimo) VALUES ('1234567890005', 'Pneu Michelin 185/60 R14', 'REF-005', 'Michelin', 'Pneus', 280.00, 380.00, 6, 2) ON DUPLICATE KEY UPDATE nome = VALUES(nome), referencia = VALUES(referencia), marca = VALUES(marca), setor = VALUES(setor), preco_compra = VALUES(preco_compra), preco_venda = VALUES(preco_venda), estoque = VALUES(estoque), estoque_minimo = VALUES(estoque_minimo)");
        }
        // Se a tabela de vendas estiver vazia, popular algumas vendas de exemplo
        const [vendasCount] = await conn.query("SELECT COUNT(*) as count FROM vendas");
        if (vendasCount[0].count === 0) {
            // Criar duas vendas de exemplo
            const [v1] = await conn.query("INSERT INTO vendas (cliente_id, usuario_id, status, forma_pagamento, subtotal, desconto, total) VALUES (1, 2, 'finalizada', 'Cartão de Crédito', 500.00, 10.00, 490.00)");
            const [v2] = await conn.query("INSERT INTO vendas (cliente_id, usuario_id, status, forma_pagamento, subtotal, desconto, total) VALUES (1, 2, 'finalizada', 'Dinheiro', 1200.00, 0.00, 1200.00)");

            // Itens para v1
            await conn.query("INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)", [v1.insertId, 1, 2, 215.00]);
            await conn.query("INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)", [v1.insertId, 4, 1, 29.90]);

            // Itens para v2
            await conn.query("INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)", [v2.insertId, 2, 3, 215.00]);
            await conn.query("INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)", [v2.insertId, 5, 2, 380.00]);

            console.log("🌱 Vendas de exemplo inseridas.");
        }

        console.log("✅ Banco de dados e tabelas prontos!");
        conn.release();
    } catch (err) {
        console.error("❌ Erro ao conectar ou inicializar tabelas:", err);
    }
})();

module.exports = pool;