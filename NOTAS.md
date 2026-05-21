### 1.¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo en este proyecto? Da al menos dos ejemplos específicos.
Nos permite trabajar con base de datos sin tener que escribir querys SQL, nos simplifica las consultas. Y es mucho más seguro, ya que evita vulnerabilidades como SQL inyeccion. 
Gestión de esquemas y migraciones controladas.


### 2.¿Qué hace prisma.$transaction([query1, query2])? ¿En qué se diferencia de prisma.$transaction(async (tx) => { ... })?
prisma.$transaction([query1, query2]) — ejecuta una lista de operaciones en paralelo pero dentro de una sola transacción. Si una falla, todas se revierten, el famoso ROLLBACK.
prisma.$transaction(async (tx) => { ... }) — te da control total, puedes poner lógica condicional, bucles, decisiones entre operaciones. Más flexible.pero

### 3.¿Qué archivo NO deberías commitear nunca al repositorio de tu schema de Prisma? ¿Y cuáles sí deben estar en el repositorio?
La que nunca debes commitear es el .env, como siempre, pero si debe estar en el respositorio "prisma/schema.psrima", porque define la DB y "prisma/migrations/..." porque te permite recrear la base de datos en otros entornos.