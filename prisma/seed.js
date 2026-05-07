const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed de datos...");

  // Limpiar datos existentes
  await prisma.favorito.deleteMany();
  await prisma.resena.deleteMany();
  await prisma.pelicula.deleteMany();
  await prisma.director.deleteMany();
  await prisma.genero.deleteMany();
  await prisma.usuario.deleteMany();

  // Crear géneros
  const generos = await prisma.genero.createMany({
    data: [
      { nombre: "Ciencia Ficción", slug: "ciencia-ficcion" },
      { nombre: "Drama", slug: "drama" },
      { nombre: "Comedia", slug: "comedia" },
      { nombre: "Acción", slug: "accion" },
      { nombre: "Terror", slug: "terror" },
    ],
  });
  console.log(`✅ ${generos.count} géneros creados`);

  // Crear directores
  const directores = await prisma.director.createMany({
    data: [
      { nombre: "Christopher Nolan" },
      { nombre: "Quentin Tarantino" },
      { nombre: "Steven Spielberg" },
      { nombre: "Denis Villeneuve" },
      { nombre: "David Fincher" },
    ],
  });
  console.log(`✅ ${directores.count} directores creados`);

  // Obtener IDs de géneros y directores
  const generoCF = await prisma.genero.findUnique({
    where: { slug: "ciencia-ficcion" },
  });
  const generoDrama = await prisma.genero.findUnique({
    where: { slug: "drama" },
  });
  const generoAccion = await prisma.genero.findUnique({
    where: { slug: "accion" },
  });

  const directorNolan = await prisma.director.findUnique({
    where: { nombre: "Christopher Nolan" },
  });
  const directorTarantino = await prisma.director.findUnique({
    where: { nombre: "Quentin Tarantino" },
  });
  const directorSpielberg = await prisma.director.findUnique({
    where: { nombre: "Steven Spielberg" },
  });

  // Crear películas
  const peliculas = await prisma.pelicula.createMany({
    data: [
      {
        titulo: "Inception",
        anio: 2010,
        nota: 8.8,
        directorId: directorNolan.id,
        generoId: generoCF.id,
        destacada: true,
      },
      {
        titulo: "The Dark Knight",
        anio: 2008,
        nota: 9.0,
        directorId: directorNolan.id,
        generoId: generoAccion.id,
        destacada: true,
      },
      {
        titulo: "Pulp Fiction",
        anio: 1994,
        nota: 8.9,
        directorId: directorTarantino.id,
        generoId: generoDrama.id,
        destacada: false,
      },
      {
        titulo: "Schindler's List",
        anio: 1993,
        nota: 9.0,
        directorId: directorSpielberg.id,
        generoId: generoDrama.id,
        destacada: false,
      },
      {
        titulo: "Interstellar",
        anio: 2014,
        nota: 8.6,
        directorId: directorNolan.id,
        generoId: generoCF.id,
        destacada: true,
      },
      {
        titulo: "Jurassic Park",
        anio: 1993,
        nota: 8.1,
        directorId: directorSpielberg.id,
        generoId: generoCF.id,
        destacada: false,
      },
    ],
  });
  console.log(`✅ ${peliculas.count} películas creadas`);

  // Crear usuarios
  const passwordHash = await bcrypt.hash("password123", 10);
  const usuarios = await prisma.usuario.createMany({
    data: [
      {
        nombre: "Admin User",
        email: "admin@test.com",
        passwordHash,
        rol: "admin",
        activo: true,
      },
      {
        nombre: "Regular User",
        email: "user@test.com",
        passwordHash,
        rol: "usuario",
        activo: true,
      },
      {
        nombre: "Another User",
        email: "user2@test.com",
        passwordHash,
        rol: "usuario",
        activo: true,
      },
    ],
  });
  console.log(`✅ ${usuarios.count} usuarios creados`);

  // Crear favoritos
  const admin = await prisma.usuario.findUnique({
    where: { email: "admin@test.com" },
  });
  const user = await prisma.usuario.findUnique({
    where: { email: "user@test.com" },
  });

  const inception = await prisma.pelicula.findFirst({
    where: { titulo: "Inception" },
  });
  const darkKnight = await prisma.pelicula.findFirst({
    where: { titulo: "The Dark Knight" },
  });
  const interstellar = await prisma.pelicula.findFirst({
    where: { titulo: "Interstellar" },
  });

  const favoritos = await prisma.favorito.createMany({
    data: [
      { usuarioId: admin.id, peliculaId: inception.id },
      { usuarioId: admin.id, peliculaId: darkKnight.id },
      { usuarioId: user.id, peliculaId: interstellar.id },
      { usuarioId: user.id, peliculaId: darkKnight.id },
    ],
  });
  console.log(`✅ ${favoritos.count} favoritos creados`);

  // Crear reseñas
  const resenas = await prisma.resena.createMany({
    data: [
      {
        peliculaId: inception.id,
        autor: "Crítico",
        texto: "Una obra maestra del cine contemporáneo",
        puntuacion: 10,
      },
      {
        peliculaId: darkKnight.id,
        autor: "Espectador",
        texto: "Excelente villano, excelente película",
        puntuacion: 9,
      },
      {
        peliculaId: interstellar.id,
        autor: "Fan",
        texto: "Emocionante y visualmente impresionante",
        puntuacion: 9,
      },
    ],
  });
  console.log(`✅ ${resenas.count} reseñas creadas`);

  console.log("\n✨ Seed completado exitosamente");
  console.log("\n📝 Usuarios de prueba:");
  console.log("  Admin: admin@test.com / password123");
  console.log("  User:  user@test.com  / password123");
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
