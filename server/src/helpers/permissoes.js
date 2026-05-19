const prisma = require("../prisma");

async function obterPermissoesUsuario(usuarioId) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: Number(usuarioId) },
    include: {
      role: {
        include: {
          permissoes: {
            include: { permissao: true },
          },
        },
      },
      permissoes: {
        include: { permissao: true },
      },
    },
  });

  if (!usuario) return null;

  const permitidas = new Set(
    usuario.role?.permissoes.map((item) => item.permissao.chave) || []
  );

  for (const item of usuario.permissoes) {
    if (item.permitido) {
      permitidas.add(item.permissao.chave);
    } else {
      permitidas.delete(item.permissao.chave);
    }
  }

  return {
    usuario,
    role: usuario.role?.nome || null,
    permissoes: Array.from(permitidas).sort(),
  };
}

async function usuarioTemPermissao(usuarioId, permissao) {
  const dados = await obterPermissoesUsuario(usuarioId);
  if (!dados) return false;

  return dados.permissoes.includes(permissao);
}

module.exports = {
  obterPermissoesUsuario,
  usuarioTemPermissao,
};
