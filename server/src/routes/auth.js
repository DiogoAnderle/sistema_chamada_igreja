const express = require("express");
const router = express.Router();
const prisma = require("../prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");
const { obterPermissoesUsuario } = require("../helpers/permissoes");

const SECRET = "segredo";

// LOGIN
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  const user = await prisma.usuario.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user) {
    return res.status(401).json({ erro: "Usuário não encontrado" });
  }

  const valido = await bcrypt.compare(senha, user.senha);

  if (!valido) {
    return res.status(401).json({ erro: "Senha inválida" });
  }

  const token = jwt.sign({ id: user.id, role: user.role?.nome }, SECRET, {
    expiresIn: "8h",
  });

  const dados = await obterPermissoesUsuario(user.id);

  res.json({
    token,
    nome: user.nome,
    usuario: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role?.nome || null,
      permissoes: dados?.permissoes || [],
    },
  });
});

router.get("/me", auth, async (req, res) => {
  const dados = await obterPermissoesUsuario(req.userId);

  if (!dados) return res.sendStatus(401);

  res.json({
    id: dados.usuario.id,
    nome: dados.usuario.nome,
    email: dados.usuario.email,
    role: dados.role,
    permissoes: dados.permissoes,
  });
});

async function atualizarMeuCadastro(req, res) {
  try {
    const { nome, email, senha } = req.body;

    const nomeLimpo = String(nome || "").trim();
    const emailLimpo = String(email || "").trim().toLowerCase();
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nomeLimpo || !emailLimpo) {
      return res.status(400).json({ erro: "Nome e email sao obrigatorios" });
    }

    if (!emailValido.test(emailLimpo)) {
      return res.status(400).json({ erro: "Informe um email valido" });
    }

    const usuarioComEmail = await prisma.usuario.findUnique({
      where: { email: emailLimpo },
      select: { id: true },
    });

    if (usuarioComEmail && usuarioComEmail.id !== req.userId) {
      return res.status(400).json({ erro: "Este email ja esta em uso" });
    }

    const data = {
      nome: nomeLimpo,
      email: emailLimpo,
    };

    if (senha) {
      data.senha = await bcrypt.hash(senha, 10);
    }

    await prisma.usuario.update({
      where: { id: req.userId },
      data,
    });

    const dados = await obterPermissoesUsuario(req.userId);

    res.json({
      id: dados.usuario.id,
      nome: dados.usuario.nome,
      email: dados.usuario.email,
      role: dados.role,
      permissoes: dados.permissoes,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ erro: "Erro ao atualizar cadastro" });
  }
}

router.put("/me", auth, atualizarMeuCadastro);
router.patch("/me", auth, atualizarMeuCadastro);

module.exports = router;
