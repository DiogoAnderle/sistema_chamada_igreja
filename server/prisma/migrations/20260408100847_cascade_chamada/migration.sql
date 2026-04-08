/*
  Warnings:

  - You are about to drop the column `sala` on the `Crianca` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Chamada" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "criancaId" INTEGER NOT NULL,
    "professorId" INTEGER NOT NULL,
    CONSTRAINT "Chamada_criancaId_fkey" FOREIGN KEY ("criancaId") REFERENCES "Crianca" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Chamada_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES "Professor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Chamada" ("createdAt", "criancaId", "id", "professorId") SELECT "createdAt", "criancaId", "id", "professorId" FROM "Chamada";
DROP TABLE "Chamada";
ALTER TABLE "new_Chamada" RENAME TO "Chamada";
CREATE TABLE "new_Crianca" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Crianca" ("createdAt", "id", "nome") SELECT "createdAt", "id", "nome" FROM "Crianca";
DROP TABLE "Crianca";
ALTER TABLE "new_Crianca" RENAME TO "Crianca";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
