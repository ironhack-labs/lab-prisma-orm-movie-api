# Notas

## 1. ¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo?

Primera ventaja mas parecido a el Leguaje Javascript hace que el entorno sea mas comodo y un paso natural al SQL Crudo, parte el autocopletado la hace una herramienta potente

```javascript
const result = await db.query(
  `SELECT * FROM peliculas WHERE director_id = $1`,
  [directorId]
)
const titulo = result.rows[0].titulo // Sin autocompletado
```
Tiene un Autotipado mas seguro

**Con Prisma:**
```javascript
const pelicula = await prisma.pelicula.findFirst({
  where: { directorId }
})
const titulo = pelicula.titulo // Autocompletado, type-safe
```

### Ventaja 2: Queries complejas sin concatenación de strings
 
**Con SQL crudo:**
```javascript
let query = "SELECT * FROM peliculas WHERE 1=1"
const params = []
if (genero) {
  params.push(genero)
  query += ` AND g.slug = $${params.length}`  // Propenso a errores
}
```
 
**Con Prisma:**
```javascript
const where = {}
if (genero) where.genero = { slug: genero }
const peliculas = await prisma.pelicula.findMany({ where })
```
 
Prisma construye el SQL por ti. No hay concatenación de strings.
 
---

## 2. ¿Qué hace `prisma.$transaction([query1, query2])`? ¿En qué se diferencia de `prisma.$transaction(async (tx) => { ... })`?

### Array Transaction: `prisma.$transaction([query1, query2])`
 
```javascript
const [peliculas, total] = await prisma.$transaction([
  prisma.pelicula.findMany({ where }),
  prisma.pelicula.count({ where })
])
```
 
- Ejecuta queries **en paralelo** (más rápido)
- Queries **independientes** (no se comunican)
- Si falla una, **todas se revierten**
- Retorna array con resultados
### Callback Transaction: `prisma.$transaction(async (tx) => { ... })`
 
```javascript
const pelicula = await prisma.$transaction(async (tx) => {
  const director = await tx.director.upsert({
    where: { nombre: "Nolan" },
    update: {},
    create: { nombre: "Nolan" }
  })
 
  return await tx.pelicula.create({
    data: {
      titulo: "Inception",
      directorId: director.id  // Usa resultado anterior
    }
  })
})
```
 
- Ejecuta queries **secuencialmente** (una tras otra)
- Queries **se comunican** (una usa resultado de la anterior)
- Si falla una, **todas se revierten**
- Puedes hacer lógica compleja
**Resumen:**
- Usa **array** cuando queries son independientes (más velocidad)
- Usa **callback** cuando una query depende de otra
---
 
## 3. ¿Qué archivo NO deberías commitear? ¿Y cuáles sí?
 
### NO Commitear (agrega a .gitignore):
 
```
node_modules/@prisma/client/  ← Se regenera con npm install
.env                           ← Contiene credenciales sensibles
.env.local
prisma/.env.local
```
 
### SÍ Commitear:
 
```
prisma/schema.prisma           ← La fuente de verdad de la BD
prisma/migrations/             ← Historial de cambios de BD
.gitignore                      ← Config de qué no commitear
```
 
**Por qué:**
- `schema.prisma` es el código que define la BD (como un Dockerfile)
- `migrations/` es el historial de cambios, permite reproducir la BD en cualquier máquina
- `.env` tiene contraseñas, nunca va al repositorio
- `node_modules/` se reinstala con `npm install`
**Flujo típico en equipo:**
1. Cambias `schema.prisma`
2. Corres `npx prisma migrate dev --name cambio_descriptivo`
3. Commiteas `schema.prisma` y `migrations/`
4. Compañero hace `git pull` + `npx prisma migrate deploy`
5. Su BD se sincroniza automáticamente
 