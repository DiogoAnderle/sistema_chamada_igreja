const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
   const adminRole = await prisma.role.upsert({
      where: { nome: "ADMIN" },
      update: {},
      create: {
         nome: "ADMIN",
         descricao: "Administrador do sistema",
      },
   });

   const permissoes = [
      "usuarios.visualizar",
      "usuarios.criar",
      "usuarios.editar",
      "usuarios.excluir",
      "roles.visualizar",
      "roles.criar",
      "roles.editar",
      "roles.excluir",
      "permissoes.visualizar",
      "chamadas.visualizar",
      "chamadas.criar",
      "chamadas.excluir",
      "professores.visualizar",
      "professores.criar",
      "professores.editar",
      "professores.excluir",
      "permissoes.editar",
      "criancas.visualizar",
      "criancas.criar",
      "criancas.editar",
      "criancas.excluir",
   ];

   for (const chave of permissoes) {
      const permissao = await prisma.permissao.upsert({
         where: { chave },
         update: {},
         create: {
            chave,
            descricao: chave,
            categoria: chave.split(".")[0],
         },
      });

      await prisma.rolePermissao.upsert({
         where: {
            roleId_permissaoId: {
               roleId: adminRole.id,
               permissaoId: permissao.id,
            },
         },
         update: {},
         create: {
            roleId: adminRole.id,
            permissaoId: permissao.id,
         },
      });
   }

   const senhaHash = await bcrypt.hash("123456", 10);

   await prisma.usuario.upsert({
      where: { email: "admin@admin.com" },
      update: {
         senha: senhaHash,
         roleId: adminRole.id,
      },
      create: {
         nome: "Administrador",
         email: "admin@admin.com",
         senha: senhaHash,
         roleId: adminRole.id,
      },
   });

   console.log("Admin criado com permissões.");
}

main()
   .catch(console.error)
   .finally(() => prisma.$disconnect());