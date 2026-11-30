# Seguridad

Si encuentras un fallo de seguridad o de privacidad (por ejemplo, una forma de que el asistente que sigue estas
instrucciones meta en el cuento datos de un niño, cargue algo de fuera en el archivo o lo envíe por su cuenta),
**no abras un issue público**. Usa «Report a vulnerability» en la pestaña Security de este repositorio: el informe
nos llega solo a nosotros.

Lo que la herramienta promete, y que está escrito como tests:

- En tu equipo no se ejecuta nada fuera del propio cuento: el repo son instrucciones (`AGENTS.md`), un ejemplo y sus
  tests. El cuento de ejemplo no carga nada de fuera. El código de `src/` solo monta la página de `docs/`, que no
  guarda ni envía nada.
- Las instrucciones no piden apellidos, colegio ni fotos de niños, y no copian obras que existen.
- Ningún cuento de quien la usa entra en este repo.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
