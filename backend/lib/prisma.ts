import { PrismaClient } from '../../prisma/generated/client/index.js'

export const prisma = new PrismaClient()

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})
