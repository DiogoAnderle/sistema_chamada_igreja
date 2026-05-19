const { usuarioTemPermissao } = require("../helpers/permissoes");

function verificarPermissao(permissao) {
  return async (req, res, next) => {
    try {
      const autorizado = await usuarioTemPermissao(req.userId, permissao);

      if (!autorizado) {
        return res.status(403).json({
          erro: "Voce nao tem permissao para executar esta acao",
          permissao,
        });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(500).json({ erro: "Erro ao validar permissao" });
    }
  };
}

module.exports = verificarPermissao;
