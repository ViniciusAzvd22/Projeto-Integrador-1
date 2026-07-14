const express = require("express");
const router = express.Router();
const produtoController = require("../controllers/produtoController");

router.get("/", produtoController.getAll);
router.get("/cod-barras/:cod_barras", produtoController.getByCodBarras);
router.get("/:id", produtoController.getById);
router.post("/", produtoController.create);
router.put("/:id", produtoController.update);
router.delete("/:id", produtoController.remove);

module.exports = router;
