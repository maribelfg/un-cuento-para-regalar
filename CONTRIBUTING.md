# Cómo proponer una mejora

Un cuento para regalar es de código abierto y mejora con lo que echa en falta quien la usa.

La forma más corta: pega en tu asistente «Quiero proponer una mejora a Un cuento para regalar». Te ayuda a
prepararla paso a paso (una copia del repo en tu cuenta, una rama, el cambio y el *pull request*), te enseña
exactamente qué se envía y no manda nada sin tu OK. Necesitas una cuenta de GitHub.

## Qué se acepta

- **Arreglos:** el asistente hizo algo que [`AGENTS.md`](AGENTS.md) no quería, o una instrucción se entiende mal.
- **Textos más claros**, en `AGENTS.md`, el README o el cuento de ejemplo.
- **Casos que faltan:** un tipo de regalo, de lector o de estilo de ilustración que las instrucciones no cubren.

## Qué no

- Cambios que rompan el formato del cuento: un solo HTML, sin nada de fuera, que se lee pasando páginas y se imprime.
- Dependencias, servicios o cualquier cosa que cargue algo de fuera.
- Personajes, mundos o estética de obras que ya existen.
- Datos de niños o de cualquier persona real, ni fotos con caras, tampoco en los ejemplos.

## Antes de enviarla

```
npm test         # sin dependencias ni red; Node 18 o superior
npm run build    # si tocas src/, el README o el ejemplo: regenera docs/
```

Si cambias `AGENTS.md`, pruébalo con un cuento inventado, en un agente de código y en un chat, y cuenta en la
propuesta qué pasó. Pequeños cambios de redacción cambian mucho lo que hace un asistente.

## Quién la revisa

Cada propuesta la revisa Cardan School. Puede que pidamos cambios o que no la aceptemos; si es así, te decimos por
qué.
