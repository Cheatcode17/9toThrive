let prisma = null;
try {
  const { PrismaClient } = require('@prisma/client');
  prisma = new PrismaClient();
} catch (e) {
  // @prisma/client not installed / not generated yet
  prisma = null;
}
module.exports = prisma;
