function verificarRole(...rolesPermitidas) {
  return (req, res, next) => {
    const roleAtual = req.usuario?.role?.nome;

    if (!roleAtual || !rolesPermitidas.includes(roleAtual)) {
      return res.status(403).json({
        erro: "Perfil sem acesso a esta rota",
        rolesPermitidas,
      });
    }

    next();
  };
}

module.exports = verificarRole;
