const service = require("../services/permissoesService");

async function listarRoles(req, res) {
  const roles = await service.listarRoles();
  res.json(roles);
}

async function listarPermissoes(req, res) {
  const permissoes = await service.listarPermissoes();
  res.json(permissoes);
}

async function listarUsuarios(req, res) {
  const usuarios = await service.listarUsuarios();
  res.json(usuarios);
}

async function listarPermissoesDoUsuario(req, res) {
  const dados = await service.listarPermissoesDoUsuario(req.params.usuarioId);

  if (!dados) {
    return res.status(404).json({ erro: "Usuario nao encontrado" });
  }

  res.json(dados);
}

async function alterarRoleUsuario(req, res) {
  const usuario = await service.alterarRoleUsuario(
    req.params.usuarioId,
    req.body.roleId
  );

  res.json(usuario);
}

async function salvarPermissaoIndividual(req, res) {
  const permissao = await service.salvarPermissaoIndividual(
    req.params.usuarioId,
    req.body.permissaoId,
    req.body.permitido
  );

  res.json(permissao);
}

async function removerPermissaoIndividual(req, res) {
  await service.removerPermissaoIndividual(
    req.params.usuarioId,
    req.params.permissaoId
  );

  res.sendStatus(204);
}

async function salvarPermissoesUsuario(req, res) {
  await service.salvarPermissoesUsuario(
    req.params.usuarioId,
    req.body.roleId,
    req.body.permissoesIndividuais || []
  );

  res.json({ ok: true });
}

module.exports = {
  listarRoles,
  listarPermissoes,
  listarUsuarios,
  listarPermissoesDoUsuario,
  alterarRoleUsuario,
  salvarPermissaoIndividual,
  removerPermissaoIndividual,
  salvarPermissoesUsuario,
};
