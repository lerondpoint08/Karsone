// Génère prisma/postgres/schema.prisma à partir du schéma principal (SQLite) pour la production PostgreSQL.
import { readFileSync, writeFileSync } from "fs";
const s = readFileSync("prisma/schema.prisma", "utf8").replace('provider = "sqlite"', 'provider = "postgresql"');
writeFileSync("prisma/postgres/schema.prisma", s);
console.log("prisma/postgres/schema.prisma à jour");
