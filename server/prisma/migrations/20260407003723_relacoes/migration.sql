/*
  Warnings:

  - You are about to drop the column `nome` on the `Chamada` table. All the data in the column will be lost.
  - Added the required column `criancaId` to the `Chamada` table without a default value. This is not possible if the table is not empty.
  - Added the required column `professorId` to the `Chamada` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `Professor` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Chamada" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "criancaId" INTEGER NOT NULL,
    "professorId" INTEGER NOT NULL,
    CONSTRAINT "Chamada_criancaId_fkey" FOREIGN KEY ("criancaId") REFERENCES "Crianca" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Chamada_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES "Professor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Chamada" ("createdAt", "id") SELECT "createdAt", "id" FROM "Chamada";
DROP TABLE "Chamada";
ALTER TABLE "new_Chamada" RENAME TO "Chamada";
CREATE TABLE "new_Crianca" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "sala" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Crianca" ("id", "nome", "sala") SELECT "id", "nome", "sala" FROM "Crianca";
DROP TABLE "Crianca";
ALTER TABLE "new_Crianca" RENAME TO "Crianca";
CREATE TABLE "new_Professor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Professor" ("id", "nome", "senha") SELECT "id", "nome", "senha" FROM "Professor";
DROP TABLE "Professor";
ALTER TABLE "new_Professor" RENAME TO "Professor";
CREATE UNIQUE INDEX "Professor_email_key" ON "Professor"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
