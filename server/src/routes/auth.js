const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const SECRET = "segredo";

// LOGIN
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  const user = await prisma.professor.findUnique({
    where: { email }
  });

  if (!user) {
    return res.status(401).json({ erro: "Usuário não encontrado" });
  }

  const valido = await bcrypt.compare(senha, user.senha);

  if (!valido) {
    return res.status(401).json({ erro: "Senha inválida" });
  }

  const token = jwt.sign({ id: user.id }, SECRET);

  res.json({ token, nome: user.nome });
});



module.exports = router;