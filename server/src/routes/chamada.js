const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const auth = require("../middleware/auth");

router.use(auth);

router.post("/", async (req, res) => {
  const { criancaId } = req.body;

  const chamada = await prisma.chamada.create({
    data: {
      criancaId,
      professorId: req.userId
    },
    include: {
      crianca: true
    }
  });

  const io = req.app.get("io");

  io.emit("nova_chamada", {
    nome: chamada.crianca.nome
  });

  res.json(chamada);
});

module.exports = router; // 🔥 ESSA LINHA É OBRIGATÓRIA