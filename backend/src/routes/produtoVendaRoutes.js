const express = require("express");
const router = express.Router();
const produtoVendaController = require("../controllers/produtoVendaController");

router.get("/venda/:id_venda", produtoVendaController.getByVenda);
router.post("/", produtoVendaController.create);
router.delete("/:id_venda/:id_produto", produtoVendaController.remove);

module.exports = router;
