const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const orders = await prisma.order.findMany({
    select: { id: true, status: true, txId: true, merchantId: true, paymentMethod: true }
  })
  console.log(JSON.stringify(orders, null, 2))
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())
