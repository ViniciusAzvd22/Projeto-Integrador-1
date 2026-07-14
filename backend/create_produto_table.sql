CREATE TABLE IF NOT EXISTS produto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cod_barras VARCHAR(100) NOT NULL UNIQUE,
  nome VARCHAR(255) NOT NULL,
  referencia VARCHAR(100),
  marca VARCHAR(100),
  setor VARCHAR(100),
  preco_compra DECIMAL(10,2),
  preco_venda DECIMAL(10,2),
  estoque INT DEFAULT 0,
  estoque_minimo INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
