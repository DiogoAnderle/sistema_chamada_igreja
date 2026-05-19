const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const verificarPermissao = require("../middleware/verificarPermissao");

router.use(auth);

router.put("/", verificarPermissao("configuracoes.editar"), async (req, res) => {
  // Exemplo de rota critica protegida no backend. Persistir configuracoes
  // pode ser ligado a uma tabela propria quando o projeto precisar.
  res.json({
    ok: true,
    configuracoes: req.body,
  });
});

module.exports = router;
