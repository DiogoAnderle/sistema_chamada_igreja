const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const auth = require("../middleware/auth");

router.use(auth);

// LISTAR
router.get("/", async (req, res) => {
  const data = await prisma.crianca.findMany();
  res.json(data);
});

// CRIAR
router.post("/", async (req, res) => {
  const { nome, sala } = req.body;

  const nova = await prisma.crianca.create({
    data: { nome, sala }
  });

  res.json(nova);
});

// EDITAR
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nome, sala } = req.body;

  const updated = await prisma.crianca.update({
    where: { id: Number(id) },
    data: { nome, sala }
  });

  res.json(updated);
});

// DELETAR
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  await prisma.crianca.delete({
    where: { id: Number(id) }
  });

  res.sendStatus(204);
});

module.exports = router;