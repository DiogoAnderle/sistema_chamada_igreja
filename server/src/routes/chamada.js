const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const auth = require("../middleware/auth");
const verificarPermissao = require("../middleware/verificarPermissao");

router.use(auth);

router.post("/", verificarPermissao("chamadas.criar"), async (req, res) => {
  const { criancaId } = req.body;

  const chamada = await prisma.chamada.create({
    data: {
      criancaId,
      professorId: req.userId,
    },
    include: {
      crianca: true,
    },
  });

  const io = req.app.get("io");

  io.emit("nova_chamada", {
    nome: chamada.crianca.nome,
  });

  res.json(chamada);
});

router.delete("/:id", verificarPermissao("chamadas.cancelar"), async (req, res) => {
  const { id } = req.params;

  await prisma.chamada.delete({
    where: { id: Number(id) },
  });

  res.sendStatus(204);
});

module.exports = router;
