const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const senha = await bcrypt.hash('123456', 10);

  await prisma.professor.create({
    data: {
      nome: 'Admin',
      email: 'admin@igreja.com',
      senha
    }
  });

  console.log('Professor criado');
}

main();