1. ¿Qué ventajas concretas ofrece Prisma frente a escribir SQL en crudo en este proyecto? Da al menos dos ejemplos específicos.

Autocompletado de los campos existentes en VS Code, uso de la propiedad include para agilizar el mapeo de tablas.

2. ¿Qué hace prisma.$transaction([query1, query2])? ¿En qué se diferencia de prisma.$transaction(async (tx) => { ... })?

prisma.$transaction([query1, query2]) es un array que ejecuta una lista de operaciones independientes, pero no permite usar el resuntado de query1 para influir en query2.

prisma.$transaction(async (tx) => { ... }) es una función interactiva que se usa cuando el paso B depende del paso A (ejecutar lógica de JavaScript).

3. ¿Qué archivo NO deberías commitear nunca al repositorio de tu schema de Prisma? ¿Y cuáles sí deben estar en el repositorio?

Nunca hay que commitear .env. Sí deben estar schema.primas y la carpeta migrations/.