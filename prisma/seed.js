const { PrismaClient } = require('./generated/client')
const { PrismaPg } = require('@prisma/adapter-pg')

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Iniciando el seed de la base de datos...')

  // Crear director
  const nolan = await prisma.director.upsert({
    where: { nombre: 'Christopher Nolan' },
    update: {},
    create: { nombre: 'Christopher Nolan' }
  })

  // Crear genero
  const sciFi = await prisma.genero.upsert({
    where: { slug: 'ciencia-ficcion' },
    update: {},
    create: { nombre: 'Ciencia Ficción', slug: 'ciencia-ficcion' }
  })

  // Crear película
  await prisma.pelicula.create({
    data: {
      titulo: 'Interstellar',
      anio: 2014,
      nota: 8.6,
      directorId: nolan.id,
      generoId: sciFi.id
    }
  })

  console.log('Seed completado: Base de datos poblada.')
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())