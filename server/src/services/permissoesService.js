const prisma = require("../prisma");
const { obterPermissoesUsuario } = require("../helpers/permissoes");

async function listarRoles() {
  return prisma.role.findMany({
    orderBy: { nome: "asc" },
    include: {
      permissoes: {
        include: { permissao: true },
      },
    },
  });
}

async function listarPermissoes() {
  return prisma.permissao.findMany({
    orderBy: [{ categoria: "asc" }, { chave: "asc" }],
  });
}

async function listarUsuarios() {
  const usuarios = await prisma.usuario.findMany({
    orderBy: { nome: "asc" },
    select: {
      id: true,
      nome: true,
      email: true,
      roleId: true,
      role: true,
      permissoes: {
        include: { permissao: true },
      },
    },
  });

  return Promise.all(
    usuarios.map(async (usuario) => {
      const finais = await obterPermissoesUsuario(usuario.id);

      return {
        ...usuario,
        permissoesFinais: finais?.permissoes || [],
      };
    })
  );
}

async function listarPermissoesDoUsuario(usuarioId) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: Number(usuarioId) },
    include: {
      role: true,
      permissoes: {
        include: { permissao: true },
      },
    },
  });

  if (!usuario) return null;

  const finais = await obterPermissoesUsuario(usuario.id);

  return {
    usuario,
    permissoesIndividuais: usuario.permissoes,
    permissoesFinais: finais?.permissoes || [],
  };
}

async function alterarRoleUsuario(usuarioId, roleId) {
  return prisma.usuario.update({
    where: { id: Number(usuarioId) },
    data: { roleId: Number(roleId) },
    select: { id: true, nome: true, email: true, role: true },
  });
}

async function salvarPermissaoIndividual(usuarioId, permissaoId, permitido) {
  return prisma.usuarioPermissao.upsert({
    where: {
      usuarioId_permissaoId: {
        usuarioId: Number(usuarioId),
        permissaoId: Number(permissaoId),
      },
    },
    update: { permitido: Boolean(permitido) },
    create: {
      usuarioId: Number(usuarioId),
      permissaoId: Number(permissaoId),
      permitido: Boolean(permitido),
    },
  });
}

async function removerPermissaoIndividual(usuarioId, permissaoId) {
  return prisma.usuarioPermissao.deleteMany({
    where: {
      usuarioId: Number(usuarioId),
      permissaoId: Number(permissaoId),
    },
  });
}

async function salvarPermissoesUsuario(usuarioId, roleId, permissoesIndividuais) {
  return prisma.$transaction(async (tx) => {
    await tx.usuario.update({
      where: { id: Number(usuarioId) },
      data: { roleId: Number(roleId) },
    });

    await tx.usuarioPermissao.deleteMany({
      where: { usuarioId: Number(usuarioId) },
    });

    for (const item of permissoesIndividuais) {
      await tx.usuarioPermissao.create({
        data: {
          usuarioId: Number(usuarioId),
          permissaoId: Number(item.permissaoId),
          permitido: Boolean(item.permitido),
        },
      });
    }
  });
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
