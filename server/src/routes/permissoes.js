const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const verificarPermissao = require("../middleware/verificarPermissao");
const controller = require("../controllers/permissoesController");

router.use(auth);
router.use(verificarPermissao("permissoes.editar"));

router.get("/roles", controller.listarRoles);
router.get("/", controller.listarPermissoes);
router.get("/usuarios", controller.listarUsuarios);
router.get("/usuarios/:usuarioId", controller.listarPermissoesDoUsuario);
router.put("/usuarios/:usuarioId/role", controller.alterarRoleUsuario);
router.post("/usuarios/:usuarioId/permissoes", controller.salvarPermissaoIndividual);
router.delete(
  "/usuarios/:usuarioId/permissoes/:permissaoId",
  controller.removerPermissaoIndividual
);
router.put("/usuarios/:usuarioId", controller.salvarPermissoesUsuario);

module.exports = router;
