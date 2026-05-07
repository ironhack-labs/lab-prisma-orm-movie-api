# Notas del Lab — Prisma ORM

## Parte 2 — Reflexión

### 1. **¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo en este proyecto?** Da al menos dos ejemplos específicos.

Una ventaja es que no hay que escribir SQL manualmente. En el lab anterior, para filtrar películas por género o director había que concatenar strings con `$1`, `$2`, etc., lo cual es fácil de romper y complejo de modificar. Con Prisma se pasa un objeto `where` y él construye el SQL solo según el schema.

Otra ventaja es que las relaciones se resuelven con `include`, sin necesidad de escribir JOINs. Por ejemplo, `include: { director: true, genero: true }` devuelve los datos del director y del género embebidos en la respuesta, algo que antes requería un JOIN en la query.

### 2. **¿Qué hace `prisma.$transaction([query1, query2])`? ¿En qué se diferencia de `prisma.$transaction(async (tx) => { ... })`?**

`prisma.$transaction([query1, query2])` ejecuta las dos queries a la vez dentro de una transacción. Si una falla, la otra también se deshace. Se usa cuando las queries son independientes entre sí.

`prisma.$transaction(async (tx) => { ... })` es para cuando el resultado de una query se necesita en la siguiente. Por ejemplo, al crear una película primero se busca o crea el director, y con su `id` se crea la película. Si algo falla en el proceso, todo se deshace.

### 3. **¿Qué archivo NO deberías commitear nunca al repositorio de tu schema de Prisma? ¿Y cuáles sí deben estar en el repositorio?**

El archivo `.env` nunca debería commitearse porque contiene la `DATABASE_URL` con el usuario y contraseña de la base de datos.

Los que sí deben estar en el repositorio son `prisma/schema.prisma`, porque define la estructura de la base de datos, y la carpeta `prisma/migrations/`, porque contiene el historial de cambios que permite reproducir la base de datos en cualquier entorno.



# ADAPTACIONES DEL LAB

## Incidencia: Prisma v7 vs README (v5/v6)

El README del lab usa sintaxis de Prisma v5/v6. Al instalar Prisma con `npm install prisma @prisma/client` se instaló la v7 (última disponible), que introduce dos cambios en el `generator client`:

| Campo | README (v5/v6) | Este proyecto (v7) |
|---|---|---|
| `provider` | `"prisma-client-js"` | `"prisma-client"` |
| `output` | no definido (va a `node_modules/@prisma/client`) | `"../src/generated/prisma"` |

Como consecuencia, el import del cliente en el código también cambia:

```js
// README (v5/v6)
const { PrismaClient } = require('@prisma/client')

// Este proyecto (v7)
const { PrismaClient } = require('../generated/prisma')
```

Los modelos, relaciones, campos y tipos del schema son idénticos en ambas versiones. El cambio es únicamente de configuración del generador.

## Adaptaciones realizadas por Prisma v7

### 1. `prisma/schema.prisma` — quitar `url` del datasource

En v7 la URL de conexión ya no va en `schema.prisma`. Si se deja, Prisma lanza el error `P1012`. Se debe eliminar:

```prisma
// INCORRECTO en v7
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// CORRECTO en v7
datasource db {
  provider = "postgresql"
}
```

La URL se configura en `prisma.config.ts`, que `prisma init` genera automáticamente:

```ts
datasource: {
  url: process.env["DATABASE_URL"],
}
```

### 2. `src/config/prisma.js` — cambiar el import del cliente

En v7 el cliente se genera en `src/generated/prisma` en lugar de `node_modules/@prisma/client`:

```js
// README (v5/v6)
const { PrismaClient } = require('@prisma/client')

// Este proyecto (v7)
const { PrismaClient } = require('../generated/prisma')
```

## Incidencia: Prisma v7 incompatible con proyectos JavaScript (CommonJS)

Prisma v7 genera el cliente únicamente en TypeScript (archivos `.ts`). Node.js no puede hacer `require()` de TypeScript directamente, por lo que un proyecto CommonJS en JavaScript no puede usarlo.

**Solución:** bajar a Prisma v6, que genera JavaScript y es compatible con `require('@prisma/client')`.

```bash
npm install prisma@^6 @prisma/client@^6
```

Cambios revertidos tras la bajada de versión:

| Archivo | Cambio |
|---|---|
| `prisma/schema.prisma` | `provider = "prisma-client"` → `"prisma-client-js"` y se elimina `output` |
| `src/config/prisma.js` | `require('../generated/prisma')` → `require('@prisma/client')` |

Con v6 el `prisma.config.ts` ya no es necesario para la URL — vuelve `url = env("DATABASE_URL")` al `datasource` del schema.
