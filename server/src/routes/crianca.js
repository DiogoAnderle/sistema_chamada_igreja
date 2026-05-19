const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const auth = require("../middleware/auth");
const verificarPermissao = require("../middleware/verificarPermissao");

router.use(auth);

// LISTAR
router.get("/", verificarPermissao("criancas.visualizar"), async (req, res) => {
  const data = await prisma.crianca.findMany();
  res.json(data);
});

// CRIAR
router.post("/", verificarPermissao("criancas.criar"), async (req, res) => {
  const { nome } = req.body;

  const nova = await prisma.crianca.create({
    data: { nome }
  });

  res.json(nova);
});

// EDITAR
router.put("/:id", verificarPermissao("criancas.editar"), async (req, res) => {
  const { id } = req.params;
  const { nome } = req.body;

  const updated = await prisma.crianca.update({
    where: { id: Number(id) },
    data: { nome }
  });

  res.json(updated);
});

// DELETAR
router.delete("/:id", verificarPermissao("criancas.excluir"), async (req, res) => {
  const { id } = req.params;

  await prisma.crianca.delete({
    where: { id: Number(id) }
  });

  res.sendStatus(204);
});

module.exports = router;
