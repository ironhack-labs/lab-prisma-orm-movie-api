const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1. Limpieza (Orden de borrado importa por las FK)
  console.log('Limpiando datos...');
  await prisma.resena.deleteMany();
  await prisma.pelicula.deleteMany();
  await prisma.director.deleteMany();
  await prisma.genero.deleteMany();

  // 2. Directores
  console.log('Creando directores...');
  const nombresDirectores = ['Christopher Nolan', 'Denis Villeneuve', 'Greta Gerwig', 'Jordan Peele', 'Alfonso Cuarón'];
  const directores = {};
  
  for (const nombre of nombresDirectores) {
    const d = await prisma.director.create({ data: { nombre } });
    directores[nombre] = d.id;
  }

  // 3. Géneros
  console.log('Creando géneros...');
  const generosData = [
    { nombre: 'Ciencia Ficción', slug: 'ciencia-ficcion' },
    { nombre: 'Drama', slug: 'drama' },
    { nombre: 'Terror', slug: 'terror' },
    { nombre: 'Animación', slug: 'animacion' },
    { nombre: 'Crimen', slug: 'crimen' },
  ];
  const generos = {};

  for (const g of generosData) {
    const gen = await prisma.genero.create({ data: g });
    generos[g.slug] = gen.id;
  }

  // 4. Películas (Usando los campos exactos de tu modelo)
  console.log('Creando películas...');
  const peliculasData = [
    { titulo: 'Inception', anio: 2010, nota: 8.8, director: 'Christopher Nolan', genero: 'ciencia-ficcion' },
    { titulo: 'Interstellar', anio: 2014, nota: 8.6, director: 'Christopher Nolan', genero: 'ciencia-ficcion' },
    { titulo: 'Oppenheimer', anio: 2023, nota: 8.5, director: 'Christopher Nolan', genero: 'drama' },
    { titulo: 'Dune', anio: 2021, nota: 8.0, director: 'Denis Villeneuve', genero: 'ciencia-ficcion' },
    { titulo: 'Blade Runner 2049', anio: 2017, nota: 8.0, director: 'Denis Villeneuve', genero: 'ciencia-ficcion' },
    { titulo: 'Arrival', anio: 2016, nota: 7.9, director: 'Denis Villeneuve', genero: 'ciencia-ficcion' },
    { titulo: 'Barbie', anio: 2023, nota: 6.9, director: 'Greta Gerwig', genero: 'drama' },
    { titulo: 'Lady Bird', anio: 2017, nota: 7.4, director: 'Greta Gerwig', genero: 'drama' },
    { titulo: 'Get Out', anio: 2017, nota: 7.7, director: 'Jordan Peele', genero: 'terror' },
    { titulo: 'Us', anio: 2019, nota: 6.8, director: 'Jordan Peele', genero: 'terror' },
    { titulo: 'Roma', anio: 2018, nota: 7.7, director: 'Alfonso Cuarón', genero: 'drama' },
    { titulo: 'Gravity', anio: 2013, nota: 7.7, director: 'Alfonso Cuarón', genero: 'ciencia-ficcion' },
  ];

  const peliculasMap = {};
  for (const p of peliculasData) {
    const pel = await prisma.pelicula.create({
      data: {
        titulo: p.titulo,
        anio: p.anio,
        nota: p.nota,
        directorId: directores[p.director], // JS usa directorId, Prisma lo mapea a director_id
        generoId: generos[p.genero],
        // FORZAMOS A QUE ESTÉN ACTIVAS
        deletedAt: null, 
        // También podemos marcar algunas como destacadas si quieres
        destacada: p.nota > 8
      }
    });
    peliculasMap[p.titulo] = pel.id;
  }

  // 5. Reseñas
  console.log('Creando reseñas...');
  const resenasData = [
    { titulo: 'Inception', autor: 'María', texto: 'Obra maestra del cine moderno', puntuacion: 9 },
    { titulo: 'Dune', autor: 'Luis', texto: 'Visualmente impresionante', puntuacion: 9 },
    { titulo: 'Oppenheimer', autor: 'Pedro', texto: 'Tres horas que pasan volando', puntuacion: 9 },
    { titulo: 'Barbie', autor: 'Elena', texto: 'Más profunda de lo que parece', puntuacion: 8 },
    { titulo: 'Roma', autor: 'Miguel', texto: 'Poesía visual pura', puntuacion: 10 }
  ];

  for (const r of resenasData) {
    await prisma.resena.create({
      data: {
        autor: r.autor,
        texto: r.texto,
        puntuacion: r.puntuacion,
        peliculaId: peliculasMap[r.titulo] // Ajusta si en Resena es peliculaId o pelicula_id
      }
    });
  }

  console.log('¡Seed completado con éxito!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });