const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

const permissoes = [
  ["usuarios.visualizar", "Visualizar usuarios", "usuarios"],
  ["usuarios.criar", "Criar usuarios", "usuarios"],
  ["usuarios.editar", "Editar usuarios", "usuarios"],
  ["usuarios.excluir", "Excluir usuarios", "usuarios"],
  ["professores.criar", "Criar professores", "professores"],
  ["professores.editar", "Editar professores", "professores"],
  ["professores.excluir", "Excluir professores", "professores"],
  ["criancas.visualizar", "Visualizar criancas", "criancas"],
  ["criancas.criar", "Criar criancas", "criancas"],
  ["criancas.editar", "Editar criancas", "criancas"],
  ["criancas.excluir", "Excluir criancas", "criancas"],
  ["chamadas.criar", "Criar chamadas", "chamadas"],
  ["chamadas.cancelar", "Cancelar chamadas", "chamadas"],
  ["configuracoes.editar", "Editar configuracoes", "configuracoes"],
  ["permissoes.editar", "Editar permissoes", "permissoes"],
];

const permissoesPorRole = {
  ADMIN: permissoes.map(([chave]) => chave),
  COORDENADOR: [
    "usuarios.visualizar",
    "professores.criar",
    "professores.editar",
    "criancas.visualizar",
    "criancas.criar",
    "criancas.editar",
    "criancas.excluir",
    "chamadas.criar",
    "chamadas.cancelar",
  ],
  PROFESSOR: ["criancas.visualizar", "chamadas.criar"],
  CRIANCAS: ["criancas.visualizar", "criancas.criar", "criancas.editar"],
};

async function main() {
  const permissoesCriadas = {};

  for (const [chave, descricao, categoria] of permissoes) {
    permissoesCriadas[chave] = await prisma.permissao.upsert({
      where: { chave },
      update: { descricao, categoria },
      create: { chave, descricao, categoria },
    });
  }

  for (const [nome, chaves] of Object.entries(permissoesPorRole)) {
    const role = await prisma.role.upsert({
      where: { nome },
      update: { descricao: `Perfil ${nome}` },
      create: { nome, descricao: `Perfil ${nome}` },
    });

    await prisma.rolePermissao.deleteMany({ where: { roleId: role.id } });

    for (const chave of chaves) {
      await prisma.rolePermissao.create({
        data: {
          roleId: role.id,
          permissaoId: permissoesCriadas[chave].id,
        },
      });
    }
  }

  const rolePainelAntiga = await prisma.role.findUnique({
    where: { nome: "PAINEL" },
  });
  const roleCriancas = await prisma.role.findUnique({
    where: { nome: "CRIANCAS" },
  });

  if (rolePainelAntiga && roleCriancas) {
    await prisma.usuario.updateMany({
      where: { roleId: rolePainelAntiga.id },
      data: { roleId: roleCriancas.id },
    });

    await prisma.role.delete({
      where: { id: rolePainelAntiga.id },
    });
  }

  await prisma.permissao.deleteMany({
    where: { chave: "painel.visualizar" },
  });

  const adminRole = await prisma.role.findUnique({ where: { nome: "ADMIN" } });
  const senha = await bcrypt.hash("123456", 10);

  await prisma.usuario.upsert({
    where: { email: "admin@igreja.com" },
    update: { roleId: adminRole.id },
    create: {
      nome: "Admin",
      email: "admin@igreja.com",
      senha,
      roleId: adminRole.id,
    },
  });

  await prisma.usuario.updateMany({
    where: { roleId: null },
    data: { roleId: adminRole.id },
  });

  console.log("Seed de roles, permissoes e usuario admin concluido");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
