# Parte 2: Reflexión

## ¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo en este proyecto?

Una ventaja importante es que Prisma hace las consultas mucho más fáciles de leer y mantener.  
Por ejemplo, en vez de escribir un `JOIN` manual para traer películas con su director y género, Prisma permite hacerlo con `include`, lo que hace el código más limpio y entendible.

Otra ventaja es la seguridad y validación de tipos.  
Con Prisma evitamos muchos errores típicos de SQL manual, como equivocarnos en nombres de columnas o construir consultas inseguras. Además, el autocompletado ayuda bastante mientras programamos.

También simplifica las migraciones de la base de datos.  
En vez de modificar tablas manualmente con SQL, Prisma genera las migraciones automáticamente a partir del schema.

---

## ¿Qué hace `prisma.$transaction([query1, query2])`? ¿En qué se diferencia de `prisma.$transaction(async (tx) => { ... })`?

`prisma.$transaction([query1, query2])` ejecuta varias consultas dentro de una única transacción.  
Si una falla, ninguna se guarda en la base de datos.

Se suele usar cuando ya tenemos las consultas preparadas y queremos ejecutarlas juntas de forma más simple.

En cambio, `prisma.$transaction(async (tx) => { ... })` permite hacer lógica más compleja dentro de la transacción.  
Por ejemplo, buscar un registro primero y luego decidir qué hacer después usando `tx`.

La versión con callback es más flexible porque permite usar condiciones, variables y lógica intermedia antes de terminar la transacción.

---

## ¿Qué archivo NO deberías commitear nunca al repositorio de tu schema de Prisma? ¿Y cuáles sí deben estar en el repositorio?

No se debería subir nunca el archivo `.env`, porque contiene información sensible como usuarios, contraseñas o claves secretas de la base de datos.

En cambio, sí deberían subirse:

- `prisma/schema.prisma`
- la carpeta `prisma/migrations`
- el código fuente del proyecto

porque esos archivos permiten reconstruir la estructura de la base de datos y el funcionamiento del proyecto en otro entorno.