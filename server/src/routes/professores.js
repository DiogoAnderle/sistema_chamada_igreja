const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const bcrypt = require("bcrypt");
const auth = require("../middleware/auth");

router.use(auth);

// LISTAR
router.get("/", async (req, res) => {
  const data = await prisma.professor.findMany({
    select: {
      id: true,
      nome: true,
      email: true
    }
  });

  res.json(data);
});

// CRIAR
router.post("/", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: "Preencha todos os campos" });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const user = await prisma.professor.create({
      data: { nome, email, senha: senhaHash }
    });

    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ erro: "Erro ao criar professor" });
  }
});

// 🔥 EDITAR (FALTAVA ISSO)
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, senha } = req.body;

    let data = { nome, email };

    if (senha) {
      data.senha = await bcrypt.hash(senha, 10);
    }

    const user = await prisma.professor.update({
      where: { id: Number(id) },
      data
    });

    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ erro: "Erro ao atualizar professor" });
  }
});

// DELETAR
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (Number(id) === req.userId) {
    return res.status(400).json({
      erro: "Você não pode excluir seu próprio usuário"
    });
  }

  await prisma.professor.delete({
    where: { id: Number(id) }
  });

  res.sendStatus(204);
});

module.exports = router;