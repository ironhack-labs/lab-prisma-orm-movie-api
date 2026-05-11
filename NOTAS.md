# Reflexión - Lab Prisma ORM Movie API

## 1. ¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo en este proyecto? Da al menos dos ejemplos específicos.

Prisma ofrece tipado estricto con autocompletado, eliminando errores de sintaxis y previniendo inyecciones SQL de forma nativa frente al uso clásico de pool.query(). Además, simplifica drásticamente el manejo de relaciones, permitiendo extraer películas junto a su director y reseñas usando un simple include en lugar de programar complejos JOIN manuales.

## 2. ¿Qué hace prisma.$transaction([query1, query2])? ¿En qué se diferencia de prisma.$transaction(async (tx) => { ... })?

El formato de array ejecuta de forma segura un bloque de consultas independientes que no necesitan interactuar entre ellas. La versión asíncrona async (tx) es una transacción interactiva que permite usar lógica de negocio (como un if) en medio de la operación, usando el ID generado en una primera consulta para alimentar la segunda.

## 3. ¿Qué archivo NO deberías commitear nunca al repositorio de tu schema de Prisma? ¿Y cuáles sí deben estar en el repositorio?

Jamás debes incluir en tu repositorio el archivo .env, ya que expondrías públicamente la cadena de conexión y credenciales de tu base de datos. Por el contrario, debes commitear siempre tu archivo schema.prisma y toda la carpeta prisma/migrations/ para garantizar que tu equipo y el servidor de producción repliquen exactamente la misma arquitectura.
