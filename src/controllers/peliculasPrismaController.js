const prisma = require('../config/prisma')
const AppError = require('../utils/AppError')

// GET /api/peliculas CAMBIADA POR FORMATO PRISMA
 const obtenerTodas = async (filtros = {}) => {
  const { genero, buscar } = filtros;

  const peliculas = await prisma.pelicula.findMany({
    where: {
      // 1. Condición obligatoria: Soft Delete
      deletedAt: null,

      // 2. Filtro por Género (Relacional)
      ...(genero && {
        genero: {
          slug: genero,
        },
      }),

      // 3. Filtro de búsqueda (Título o Nombre del Director)
      ...(buscar && {
        OR: [
          { titulo: { contains: buscar, mode: 'insensitive' } },
          { director: { nombre: { contains: buscar, mode: 'insensitive' } } },
        ],
      }),
    },
    // 4. Incluimos los datos de las relaciones (como los JOINs)
    include: {
      director: true,
      genero: true,
    },
    // 5. Ordenamiento
    orderBy: {
      nota: 'desc',
    },
  });

  return peliculas;
}

// GET /api/peliculas/:id
const obtenerPelicula = async (req, res, next) => {
  try {
    const pelicula = await prisma.pelicula.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        director: true,
        genero: true,
        resenas: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        _count: { select: { resenas: true, favoritos: true } }
      }
    })

    if (!pelicula) {
      throw new AppError('Película no encontrada', 404)
    }

    res.json(pelicula)
  } catch (err) {
    next(err)
  }
}

// POST /api/peliculas
const crearPelicula = async (req, res, next) => {
  try {
    const { titulo, anio, nota, director, genero } = req.body

    if (!titulo || !anio) {
      throw new AppError('titulo y anio son obligatorios', 400)
    }

    // Buscar o crear director y género en una transacción
    const pelicula = await prisma.$transaction(async (tx) => {
      let directorId = null
      if (director) {
        const directorRecord = await tx.director.upsert({
          where: { nombre: director },
          update: {},
          create: { nombre: director }
        })
        directorId = directorRecord.id
      }

      let generoId = null
      if (genero) {
        const generoRecord = await tx.genero.findFirst({
          where: {
            OR: [
              { slug: genero.toLowerCase() },
              { nombre: { equals: genero, mode: 'insensitive' } }
            ]
          }
        })
        generoId = generoRecord?.id || null
      }

      return tx.pelicula.create({
        data: {
          titulo,
          anio: Number(anio),
          nota: nota ? Number(nota) : null,
          directorId,
          generoId
        },
        include: {
          director: true,
          genero: true
        }
      })
    })

    res.status(201).json(pelicula)
  } catch (err) {
    next(err)
  }
}

// PUT /api/peliculas/:id
const actualizarPelicula = async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const { titulo, anio, nota, directorId, generoId } = req.body

    const existe = await prisma.pelicula.findUnique({ where: { id } })
    if (!existe) {
      throw new AppError('Película no encontrada', 404)
    }

    const pelicula = await prisma.pelicula.update({
      where: { id },
      data: {
        titulo,
        anio: anio ? Number(anio) : undefined,
        nota: nota !== undefined ? (nota ? Number(nota) : null) : undefined,
        directorId: directorId ? Number(directorId) : undefined,
        generoId: generoId ? Number(generoId) : undefined
      },
      include: { director: true, genero: true }
    })

    res.json(pelicula)
  } catch (err) {
    next(err)
  }
}

// DELETE /api/peliculas/:id LO CAMBIAMOS POR UPDATE.. POR EL BONUS 1
const eliminarPelicula = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    // 1. Buscamos la película, pero verificamos que no esté ya "borrada"
    const pelicula = await prisma.pelicula.findFirst({
      where: { 
        id,
        deletedAt: null // Solo nos importa si existe y no tiene fecha de borrado
      }
    });

    if (!pelicula) {
      throw new AppError('Película no encontrada', 404);
    }

    // 2. En lugar de .delete(), usamos .update()
    await prisma.pelicula.update({
      where: { id },
      data: {
        deletedAt: new Date(), // Guardamos el momento exacto del borrado
      },
    });

module.exports = { listarPeliculas, obtenerPelicula, crearPelicula, actualizarPelicula, eliminarPelicula }