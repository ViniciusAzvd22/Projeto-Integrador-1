const express = require("express");
const router = express.Router();
const vendaController = require("../controllers/vendaController");

router.get("/", vendaController.getAll);
router.get("/:id", vendaController.getById);
router.post("/", vendaController.create);
router.put("/:id", vendaController.update);
router.delete("/:id", vendaController.remove);

module.exports = router;
