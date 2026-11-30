# Un cuento para regalar · Escrito contigo, ilustrado por tu asistente

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es?utm_source=un-cuento-para-regalar&utm_medium=readme&utm_campaign=adviento-2026) · YOUR AI-NATIVE SCHOOL.**

Un regalo que no se compra: un cuento corto para alguien a quien quieres, con las cosas que le encantan dentro de
la historia. Tu asistente de IA te hace cuatro preguntas, te propone el cuento, lo cambia contigo y lo dibuja. Sale
un solo archivo que se lee pasando páginas en el móvil o el ordenador y se imprime, una página por hoja. La
dedicatoria la escribes tú.

Pega esto en Claude, ChatGPT o el asistente que uses:

```
Hazme un cuento para regalar siguiendo https://github.com/CardanSchool/un-cuento-para-regalar
```

Léelo antes con el de ejemplo: [cardanschool.github.io/un-cuento-para-regalar](https://cardanschool.github.io/un-cuento-para-regalar/).

**In English.** Un cuento para regalar («a story to give») writes a short illustrated story with your AI
assistant, for someone you love, with the things they love inside it. You get a single HTML file you can read page
by page or print. You write the dedication yourself. For now it works in Spanish.

## Qué sale

| | |
|---|---|
| **El cuento** | De 6 a 10 páginas, más la portada y la dedicatoria, con una o dos frases por página. Se lee en voz alta en unos cinco minutos |
| **Las ilustraciones** | Las dibuja tu asistente dentro del propio archivo: papel recortado, trazo o geométrico. O tus dibujos o fotos de cosas, sitios o animales |
| **Un solo archivo** | Se pasa de página con las flechas o el teclado y se imprime, cada página en su hoja. No carga nada de internet |
| **La dedicatoria** | La escribes tú: abres el archivo con el Bloc de notas, buscas `CAMBIA AQUÍ` y la cambias |

Ábrelo con doble clic: [`ejemplo/cuento.html`](ejemplo/cuento.html) es «El tren de los charcos», un cuento de 8
páginas en estilo papel recortado.

## Lo que hace y lo que no

- **No copia cuentos que existen:** ni personajes, ni mundos, ni el estilo de películas o autores conocidos. Si le
  pides uno, te propone algo propio con lo que te gusta de él.
- **Si es para un niño:** solo su nombre de pila o un apodo, nunca apellidos, colegio ni fotos suyas. Y si lo
  compartes, mejor la portada o una página sin su nombre.
- **Sin personas reconocibles en los dibujos:** si usas dibujos o fotos tuyas, solo de cosas, sitios o animales.
- **No envía nada:** el cuento es un archivo tuyo; lo regalas tú.

## Preguntas frecuentes

**¿Qué es Un cuento para regalar?**
Una herramienta abierta de Cardan School, de código abierto y con licencia MIT, para escribir con tu asistente de
IA un cuento corto e ilustrado para alguien (un niño, tu pareja, un amigo, tu madre). Te lo deja en un solo
archivo HTML que se lee pasando páginas en el móvil o el ordenador y se imprime, una página por hoja.

**¿Con qué asistentes funciona?**
Con Claude, ChatGPT o el asistente que uses. Le pegas la frase «Hazme un cuento para regalar siguiendo
https://github.com/CardanSchool/un-cuento-para-regalar». Si puede escribir archivos, lo guarda donde le digas; si
es un chat, te lo da entero en un bloque de código para que lo guardes con un nombre que acabe en .html.

**¿Qué me pregunta?**
Cuatro cosas, de una en una: para quién es y qué edad tiene, tres cosas que le encantan a esa persona, qué quieres
que sienta al leerlo y el estilo de las ilustraciones. Antes de dibujar nada, te enseña el título y el cuento en
texto, página por página, para que cambies lo que quieras.

**¿Quién dibuja las ilustraciones?**
Tu asistente, dentro del propio archivo, con el mismo personaje en todas las páginas y cuatro colores como mucho,
para que parezca un libro. Eliges el estilo: papel recortado, trazo o geométrico. Si tienes dibujos o fotos tuyas
de cosas, sitios o animales, sin personas, también pueden ir.

**¿Puedo pedirle uno como el de una película?**
No copia personajes, mundos, títulos ni la estética de cuentos, películas o series que ya existen. Si se lo
pides, te lo dice en una línea y te propone una idea propia que recoja lo que te gusta de eso.

**¿Qué pasa si es para un niño?**
En el cuento va solo su nombre de pila o un apodo, nunca sus apellidos, su colegio ni dónde vive. No usa fotos de
niños, aunque se las pases. Si compartes el cuento, mejor la portada o una página sin su nombre.

**¿Cómo lo imprimo y cómo cambio la dedicatoria?**
Para imprimirlo, abre el archivo y usa Imprimir, en papel o como «Guardar como PDF»: cada página sale en su hoja,
sin las flechas. Para la dedicatoria, ábrelo con un editor de texto (el Bloc de notas vale), busca CAMBIA AQUÍ,
escribe la tuya y guarda. Es lo único del cuento que no escribe tu asistente.

**¿Cuánto cuesta?**
Nada. Es de código abierto, con licencia MIT, y no hay nada que instalar: funciona con el asistente que ya
tienes.

## Para quien quiera tocarlo

El producto es [`AGENTS.md`](AGENTS.md) y el cuento de ejemplo: en tu equipo no se instala nada.

```
npm run build   # regenera docs/ (la página, el cuento de ejemplo y llms.txt) desde src/, el README y ejemplo/
npm test        # sin dependencias ni red; Node 18 o superior
```

- `ejemplo/cuento.html`: el cuento de referencia. Los tests comprueban que no carga nada de fuera, que tiene entre 6
  y 10 páginas con ilustración y texto, que cada dibujo tiene su descripción, que no pasa de cuatro colores, que el
  personaje se reutiliza y que lleva la dedicatoria para cambiar y el pie.
- `src/`: la página de `docs/` (un solo HTML, sin nada externo, con el cuento al lado para leerlo). Las preguntas
  frecuentes de la página y de `docs/llms.txt` salen de este README. `node src/og-image.mjs` dibuja las imágenes
  de los enlaces con las ilustraciones del propio cuento.
- `test/`: además, los textos de la marca, que la página no carga nada de fuera y que cada enlace a la web de la
  escuela dice de dónde viene.

Si cambias `AGENTS.md`, vuelve a probar la frase en un agente de código y en un chat.

¿Has echado algo en falta? Pega en tu asistente «Quiero proponer una mejora a Un cuento para regalar» y te ayuda
a proponer el cambio. Qué se acepta, en [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licencia

Código con licencia [MIT](LICENSE). Hecho por [Cardan School](https://www.cardanschool.com/es?utm_source=un-cuento-para-regalar&utm_medium=readme&utm_campaign=adviento-2026).
Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1
([`licenses/`](licenses/)). Los logos de Cardan School no entran en la licencia.

## Más herramientas de Cardan School

- [Builder Recap](https://github.com/CardanSchool/builder-recap): tu año construyendo con IA, en tarjetas para
  compartir.
- [Platón](https://github.com/CardanSchool/platon): tu prioridad del trimestre, revisada cada viernes con tu
  asistente de IA.
- El calendario de adviento de Cardan School: Un cuento para regalar es el día 20. Cada día, una herramienta nueva
  en [www.cardanschool.com/adviento](https://www.cardanschool.com/adviento?utm_source=un-cuento-para-regalar&utm_medium=readme&utm_campaign=adviento-2026).
