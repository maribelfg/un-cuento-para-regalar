// Lo que comparten la página y su montaje (Node): las direcciones, la frase, la marca de origen de los enlaces a la
// web de la escuela y la línea del calendario de adviento.
// No es un módulo: `src/build.mjs` lo junta con `pagina.js` y también lo carga para los tests.
const NOMBRE = 'Un cuento para regalar';
const REPO = 'https://github.com/CardanSchool/un-cuento-para-regalar';
const PAGINA = 'https://cardanschool.github.io/un-cuento-para-regalar/';
const EJEMPLO = 'ejemplo.html'; // el cuento de ejemplo, al lado de la página: se lee dentro de ella y se abre aparte
const FRASE = `Hazme un cuento para regalar siguiendo ${REPO}`;

// La web de la escuela. La raíz sola acaba en la versión en inglés: lo que se enlaza es `/es` o una página concreta.
const WEB = 'https://www.cardanschool.com';
const WEB_ES = `${WEB}/es`;
const ADVIENTO = `${WEB}/adviento`;
const ADVIENTO_VISIBLE = 'www.cardanschool.com/adviento';
// El temario del curso «Git, GitHub y Second Brain»: solo lo nombra el asistente, una vez, al proponer una mejora.
const TEMARIO = `${WEB_ES}/full-path-landing`;

// Todo enlace que alguien puede pulsar hacia la web de la escuela dice de dónde viene: `medio` es `readme`, `pagina`,
// `asistente` (lo que escribe el asistente) o `cuento` (el pie del cuento que se lleva la persona). No la llevan las
// direcciones que solo identifican (canonical, og:url, datos estructurados) ni `llms.txt`.
const UTM_ORIGEN = 'un-cuento-para-regalar';
const UTM_CAMPANA = 'adviento-2026';
const UTM_MEDIOS = ['readme', 'pagina', 'asistente', 'cuento'];
function conUtm(url, medio) {
  if (!UTM_MEDIOS.includes(medio)) throw new Error(`Medio desconocido: ${medio}`);
  if (url !== WEB_ES && url !== ADVIENTO && url !== TEMARIO) throw new Error(`A la web se enlaza con /es, /adviento o el temario, no con ${url}`);
  const marca = `?utm_source=${UTM_ORIGEN}&utm_medium=${medio}&utm_campaign=${UTM_CAMPANA}`;
  return url === TEMARIO ? `${url}${marca}#temario` : `${url}${marca}`;
}

// Lo que se enlaza además de la escuela y del repo: las otras dos herramientas abiertas, que ya son públicas.
const BUILDER_RECAP = 'https://github.com/CardanSchool/builder-recap';
const PLATON = 'https://github.com/CardanSchool/platon';
// El día del calendario, en un solo sitio (provisional: es una herramienta de reserva). Si cambia, se cambia aquí y
// los tests dicen qué textos lo repiten (el README y la línea del último mensaje de AGENTS.md).
const DIA = 20;
const ADVIENTO_DURANTE = `Día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en`;
const ADVIENTO_DESPUES = 'Forma parte del calendario de adviento 2026 de Cardan School';

// Mientras dura el calendario (hasta el 25/12/2026), «Día N del calendario…»; desde el 26, el texto que no caduca.
function lineaAdviento(hoy) {
  const durante = hoy.a * 10000 + hoy.m * 100 + hoy.d <= 20261225;
  return durante ? { durante, texto: `${ADVIENTO_DURANTE} `, enlace: ADVIENTO_VISIBLE } : { durante, texto: '', enlace: ADVIENTO_DESPUES };
}
const hoyLocal = () => { const d = new Date(); return { a: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; };
