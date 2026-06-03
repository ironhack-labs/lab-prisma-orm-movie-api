# Reflexión - PostgreSQL Avanzado

1. **¿Cuándo es contraproducente crear un índice?**
Es contraproducente en tablas que sufren un gran volumen de operaciones de escritura (`INSERT`, `UPDATE`, `DELETE`). Cada vez que se modifican los datos de la tabla, el motor de base de datos también debe actualizar los índices asociados. Si hay muchos índices, el rendimiento de las escrituras se reducirá drásticamente. Además, los índices consumen espacio en disco adicional, por lo que no conviene crearlos para columnas que se usan rara vez para realizar filtrados (`WHERE`) o uniones (`JOIN`).

2. **¿Qué diferencia hay entre `RANK()` y `DENSE_RANK()`?**
La diferencia principal radica en cómo gestionan los empates:
- `RANK()` deja "huecos" en la numeración de los siguientes registros si hay un empate. Por ejemplo, si las películas "Dune" y "Blade Runner 2049" empatan en el puesto 1 de su género con una nota de 8.0, la siguiente película ("Arrival", con 7.9) obtendrá la posición 3.
- `DENSE_RANK()` no deja huecos. En el mismo escenario, "Arrival" obtendría la posición 2, garantizando que todos los rangos sean consecutivos.

3. **¿Por qué el trigger usa `AFTER INSERT OR UPDATE OR DELETE` en lugar de `BEFORE`?**
Se usa `AFTER` porque el propósito principal de un trigger de auditoría es registrar los cambios que *efectivamente se han aplicado* en la base de datos. Si usáramos `BEFORE` y la operación llegase a fallar de forma posterior (por ejemplo, debido a una validación, restricción de clave foránea o unicidad), el trigger igualmente habría insertado el registro en la tabla de auditoría, generando un "falso positivo" de una operación que nunca llegó a completarse.

# Parte 2: Reflexión - Prisma ORM

1. **¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo en este proyecto?**
- **Seguridad de tipos y autocompletado:** Prisma genera un cliente a medida que previene errores en tiempo de desarrollo.
- **Reducción de código (Boilerplate):** Como vimos en el nuevo controlador, las consultas complejas con múltiples `JOINs` para traer las relaciones del director y el género se simplificaron utilizando objetos relacionales (con la propiedad `include`).

2. **¿Qué hace `prisma.$transaction([query1, query2])`? ¿En qué se diferencia de `prisma.$transaction(async (tx) => { ... })`?**
La forma de matriz `[query1, query2]` ejecuta de manera secuencial una lista predefinida de operaciones de Prisma independientes dentro de una transacción, ideal para cosas sencillas (como en `listarPeliculas` para traer las películas y el conteo en paralelo). La versión interactiva `async (tx) => { ... }` permite usar lógica en JavaScript en medio de las consultas; por ejemplo en `crearPelicula`, pudimos esperar al ID devuelto por el `tx.director.upsert` para inyectarlo en las siguientes operaciones de la transacción.

3. **¿Qué archivo NO deberías commitear nunca al repositorio de tu schema de Prisma? ¿Y cuáles sí deben estar en el repositorio?**
**NO** se debe subir nunca el archivo `.env` ya que expone nuestras credenciales a la base de datos mediante el `DATABASE_URL`. **SÍ** se deben commitear tu `prisma/schema.prisma` y toda la carpeta generada internamente por las migraciones `prisma/migrations/`, permitiendo que el resto del equipo pueda reconstruir de manera idéntica el estado de la base de datos.

# Registro de Complicaciones Técnicas (Para el profesor)

Durante el desarrollo de la Parte 2 del laboratorio surgieron varios retos técnicos particulares del entorno de desarrollo (Windows + Node 24) que requirieron soluciones específicas:

1. **Incompatibilidad de Prisma con Node 24 (WASM):** El motor clásico de Prisma arrojaba errores al intentar descargar y ejecutar el binario `query_engine_bg.postgresql.wasm-base64.js`. Fue necesario forzar la instalación a `prisma@latest` (v7) para obtener soporte completo.
2. **Rutas absolutas cacheadas en `node_modules`:** Al traer la carpeta `node_modules` desde otro proyecto previo, el cliente de Prisma fallaba devolviendo `MODULE_NOT_FOUND` en `.prisma/client/default`. Esto ocurre porque Prisma genera código con rutas absolutas (hardcoded) hacia el disco duro original. Se solucionó forzando el `output` del cliente a una carpeta local visible (`./generated/client`).
3. **Breaking changes en Prisma 7:** Al haber subido de versión, nos topamos con que Prisma 7 ya no permite usar la propiedad `url` en el `schema.prisma`. Tuvimos que reestructurar la conexión, instalar `@prisma/adapter-pg` e instanciar `PrismaPg` inyectándole el `connectionString` manualmente tanto en la API como en el script de Seed.
