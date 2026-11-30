// Monta la página de la herramienta: un solo HTML, sin nada externo, a partir de las piezas de `src/app`, de las
// preguntas frecuentes y las tablas del README. A su lado deja el cuento de ejemplo, tal cual, para leerlo dentro de la
// página. `node src/build.mjs` regenera `docs/index.html`, `docs/ejemplo.html` y `docs/llms.txt`. Los archivos de `src/app/*.js` no son módulos: comparten ámbito.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(here, '..');
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8').replace(/\r\n/g, '\n');
const rdRaiz = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8').replace(/\r\n/g, '\n');
const script = (code) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dataSvg = (txt) => `data:image/svg+xml;base64,${Buffer.from(txt).toString('base64')}`;

// La lógica, cargada igual que en la página: una sola fuente para Node y para el navegador.
export const logica = new Function(`${rd('logica.js')}
  return { NOMBRE, REPO, PAGINA, EJEMPLO, WEB, WEB_ES, FRASE, ADVIENTO, ADVIENTO_VISIBLE, TEMARIO, ADVIENTO_DURANTE, ADVIENTO_DESPUES,
    BUILDER_RECAP, PLATON, DIA, UTM_ORIGEN, UTM_CAMPANA, UTM_MEDIOS, conUtm, lineaAdviento };`)();
const L = logica;

// --- Markdown → HTML, solo lo que usa el README: títulos, párrafos, listas, tablas, negrita,
// código y enlaces. Todo el texto se escapa antes de darle formato. Un enlace relativo apunta al archivo en
// el repo; uno a la web de la escuela pasa a decir que viene de la página (en el cuento dice que viene del cuento).
const destino = (u) => {
  if (!/^https?:/.test(u)) return `${L.REPO}/blob/main/${u}`;
  if (!u.startsWith(L.WEB)) return u;
  return L.conUtm(u.replace(/&amp;/g, '&').split('?')[0], 'pagina').replace(/&/g, '&amp;');
};
export function enLinea(md) {
  return esc(md)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${destino(u)}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
export function mdAHtml(md, { h1 = 'h3', h2 = 'h4' } = {}) {
  const lineas = md.replace(/\r\n/g, '\n').split('\n'), out = [];
  const celdas = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const lista = (i, re, etiqueta) => {
    const items = [];
    while (i < lineas.length && (re.test(lineas[i]) || (items.length && /^ {2,}\S/.test(lineas[i])))) {
      if (re.test(lineas[i])) items.push(lineas[i].replace(re, '')); else items[items.length - 1] += ` ${lineas[i].trim()}`;
      i++;
    }
    out.push(`<${etiqueta}>\n${items.map((t) => `<li>${enLinea(t)}</li>`).join('\n')}\n</${etiqueta}>`);
    return i;
  };
  for (let i = 0; i < lineas.length;) {
    const l = lineas[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('## ')) { out.push(`<${h2}>${enLinea(l.slice(3))}</${h2}>`); i++; continue; }
    if (l.startsWith('# ')) { out.push(`<${h1}>${enLinea(l.slice(2))}</${h1}>`); i++; continue; }
    if (/^---+$/.test(l.trim())) { out.push('<hr>'); i++; continue; }
    if (l.startsWith('|')) {
      const filas = []; while (i < lineas.length && lineas[i].startsWith('|')) filas.push(celdas(lineas[i++]));
      const [cab, , ...cuerpo] = filas;
      const cabecera = cab.some(Boolean) ? `<thead><tr>${cab.map((c) => `<th>${enLinea(c)}</th>`).join('')}</tr></thead>\n` : '';
      out.push(`<table>\n${cabecera}<tbody>\n${cuerpo.map((f) =>
        `<tr>${f.map((c, k) => `<td${cab[k] ? ` data-th="${esc(cab[k].replace(/\*\*/g, ''))}"` : ''}>${enLinea(c)}</td>`).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`);
      continue;
    }
    if (l.startsWith('- ')) { i = lista(i, /^- /, 'ul'); continue; }
    if (/^\d+\. /.test(l)) { i = lista(i, /^\d+\. /, 'ol'); continue; }
    const parrafo = [];
    while (i < lineas.length && lineas[i].trim() && !/^(#{1,2} |\||- |\d+\. |---+$)/.test(lineas[i])) parrafo.push(lineas[i++].trim());
    out.push(`<p>${enLinea(parrafo.join(' '))}</p>`);
  }
  return out.join('\n');
}

// --- Lo que sale del README (una sola fuente): las preguntas frecuentes, la tabla de «Qué sale» y lo que hace y no. ---
const seccion = (titulo) => (rdRaiz('README.md').split(new RegExp(`^## ${titulo}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
const plano = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
// Bloques «**¿Pregunta?**» + respuesta, en texto plano.
export function faq() {
  return seccion('Preguntas frecuentes').split(/\n\s*\n/).map((b) => b.trim().match(/^\*\*(¿[^*]+\?)\*\*\s*\n([\s\S]+)$/)).filter(Boolean)
    .map(([, q, a]) => ({ q: plano(q), a: plano(a) }));
}
// De «Qué sale», solo la tabla; de «Lo que hace y lo que no», solo la lista (con sus líneas de continuación).
export const queSale = () => seccion('Qué sale').split('\n').filter((l) => l.startsWith('|')).join('\n');
export const reglas = () => seccion('Lo que hace y lo que no').split('\n').filter((l) => /^(- | {2,}\S)/.test(l)).join('\n');
// El cuento de ejemplo: va en `docs/ejemplo.html` sin tocar.
export const ejemplo = () => rdRaiz('ejemplo', 'cuento.html');

// --- Para buscadores, asistentes y redes (GEO). Nada de esto carga nada: son textos y direcciones. ---
export const TITULO = 'Un cuento para regalar · Escrito contigo, ilustrado por tu asistente';
export const DESCRIPCION = 'Escribe con tu asistente de IA un cuento corto e ilustrado para alguien a quien quieres, en un solo archivo que se lee y se imprime. '
  + 'Una herramienta abierta de Cardan School.';
// Las imágenes para redes (1200 × 630) y para la vista previa del repo (1280 × 640): `node src/og-image.mjs`.
export const OG = { url: `${L.PAGINA}og.png`, ancho: 1200, alto: 630,
  alt: 'Un cuento para regalar: tres páginas ilustradas del cuento de ejemplo, El tren de los charcos, con Lía, su gata Miga y un tren de cajas, de Cardan School.' };
const CALENDARIO = 'Calendario de adviento 2026 de Cardan School';
const BUILDER_RECAP_QUE = 'Tu año construyendo con IA, en tarjetas para compartir.';
const PLATON_QUE = 'Tu prioridad del trimestre, revisada cada viernes con tu asistente de IA.';
// Los identificadores de la escuela y del calendario no llevan marca de origen: no son enlaces que se pulsen.
const ORG = { '@type': 'Organization', '@id': `${L.WEB}/#organizacion`, name: 'Cardan School', url: L.WEB, slogan: 'YOUR AI-NATIVE SCHOOL' };

export function jsonLd() {
  const pkg = JSON.parse(rdRaiz('package.json'));
  const org = { '@id': ORG['@id'] };
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: L.NOMBRE, url: L.PAGINA, description: DESCRIPCION, image: OG.url, inLanguage: 'es',
      applicationCategory: 'LifestyleApplication', operatingSystem: 'Navegador web',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: org, sameAs: [L.REPO],
      isPartOf: { '@type': 'WebPage', name: CALENDARIO, url: L.ADVIENTO, publisher: org } },
    { '@type': 'SoftwareSourceCode', name: L.NOMBRE, codeRepository: L.REPO, license: `${L.REPO}/blob/main/LICENSE`,
      version: pkg.version, programmingLanguage: 'Markdown', keywords: pkg.keywords.join(', '), author: org, description: pkg.description },
    ORG,
    { '@type': 'ItemList', name: 'Herramientas abiertas de Cardan School', itemListElement: [
      { '@type': 'ListItem', position: 1, name: L.NOMBRE, url: L.REPO },
      { '@type': 'ListItem', position: 2, name: 'Builder Recap', description: BUILDER_RECAP_QUE, url: L.BUILDER_RECAP },
      { '@type': 'ListItem', position: 3, name: 'Platón', description: PLATON_QUE, url: L.PLATON },
    ] },
    { '@type': 'FAQPage', inLanguage: 'es', mainEntity: faq().map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
}

// `docs/llms.txt`: lo que un asistente necesita saber de la herramienta sin abrir la página. Sus enlaces no llevan
// marca de origen.
export function llmsTxt() {
  const repo = L.REPO.replace('https://', ''), min = (s) => `${s[0].toLowerCase()}${s.slice(1)}`;
  return `# ${L.NOMBRE}

> Un cuento para regalar es una herramienta de código abierto (MIT) de Cardan School para escribir, con el asistente de IA que la persona ya usa (Claude, ChatGPT u otro), un cuento corto e ilustrado para alguien a quien quiere: un niño, su pareja, un amigo, su madre. El asistente hace cuatro preguntas, de una en una, propone el cuento en texto, lo cambia con ella y lo dibuja en SVG dentro de un solo archivo HTML que se lee pasando páginas y se imprime, una página por hoja. La dedicatoria la escribe la persona. Es original: no copia personajes, mundos ni la estética de obras que existen. En español.

Para pedírselo a un asistente basta con una frase: «${L.FRASE}».

## Uso

- [Instrucciones para agentes](${L.REPO}/blob/main/AGENTS.md): lo que hace un asistente cuando le pegan la frase, y cómo es el archivo.
- [README](${L.REPO}/blob/main/README.md): qué sale, lo que hace y lo que no, y preguntas frecuentes.
- [Cuento de ejemplo](${L.PAGINA}${L.EJEMPLO}): «El tren de los charcos», 8 páginas en estilo papel recortado. Su código: [ejemplo/cuento.html](${L.REPO}/blob/main/ejemplo/cuento.html).
- [La página](${L.PAGINA}): qué es, la frase para copiar y el cuento de ejemplo para leer.

## Datos clave

- Cuatro preguntas: para quién es y qué edad tiene, tres cosas que le encantan, qué quiere que sienta al leerlo y el estilo de las ilustraciones (papel recortado, trazo, geométrico, o sus dibujos o fotos de cosas, sitios o animales).
- De 6 a 10 páginas, más la portada y la dedicatoria, con una o dos frases y una ilustración por página. Se lee en voz alta en unos cinco minutos.
- Antes de dibujar, el asistente enseña el título y el cuento en texto, página por página, para cambiarlo.
- Las ilustraciones van en SVG dentro del archivo: tres capas, el mismo personaje en todas las páginas y cuatro colores como mucho. Cada una con su texto alternativo.
- El archivo no carga nada de internet: se abre sin conexión. Al imprimir, cada página en su hoja.
- Si el cuento es para un niño, solo su nombre de pila o un apodo: nunca apellidos, colegio ni dónde vive, y ninguna foto suya. Sin personas reconocibles en los dibujos.
- No copia personajes, mundos, títulos ni estilos de cuentos, películas o series que existen: si se lo piden, propone una idea propia.
- La dedicatoria es lo único que escribe la persona: busca «CAMBIA AQUÍ» en el archivo. El asistente no envía ni publica el cuento.
- Un cuento para regalar es el día ${L.DIA} del calendario de adviento 2026 de Cardan School, que publica una herramienta nueva cada día del 1 al 25 de diciembre de 2026: [${L.ADVIENTO_VISIBLE}](${L.ADVIENTO}).
- Licencia: MIT (${repo}). Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1.

## Preguntas frecuentes

${faq().map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## In English

Un cuento para regalar ("a story to give") is an open-source (MIT) tool by Cardan School to write, with the AI assistant you already use, a short illustrated story for someone you love, with the things they love inside it. The assistant asks four questions, shows you the story in text first, and then draws it in SVG inside a single HTML file you can read page by page or print. It is always original: no characters, worlds or styles from existing stories or films. For a child, only a first name or nickname, and no photos. To use it, tell your assistant: "${L.FRASE}". For now it works in Spanish.

## Más herramientas de Cardan School

- [Builder Recap](${L.BUILDER_RECAP}): ${min(BUILDER_RECAP_QUE)}
- [Platón](${L.PLATON}): ${min(PLATON_QUE)}
- [Calendario de adviento de Cardan School](${L.ADVIENTO}): cada día, una herramienta nueva en ${L.ADVIENTO_VISIBLE}. Un cuento para regalar es el día ${L.DIA}.

## Quién lo hace

- [Cardan School](${L.WEB_ES}): YOUR AI-NATIVE SCHOOL. Enseña a construir y lanzar tu propio producto con Claude Code y agentes de IA, de la idea a producción.
`;
}

export function buildPage() {
  const A = {}; new Function('window', rd('assets.js'))({ set ASSETS(v) { Object.assign(A, v); } });
  const app = ["(() => {\n'use strict';", rd('logica.js'), rd('pagina.js'), '})();'].join('\n');
  const preguntas = faq().map(({ q, a }) => `    <div class="pregunta"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('\n');
  return rd('shell.html')
    .replaceAll('<!--TITULO-->', esc(TITULO))
    .replaceAll('<!--DESCRIPCION-->', esc(DESCRIPCION))
    .replaceAll('<!--OG_IMAGEN-->', OG.url)
    .replace('<!--OG_ANCHO-->', OG.ancho).replace('<!--OG_ALTO-->', OG.alto).replace('<!--OG_ALT-->', esc(OG.alt))
    .replace('<!--JSONLD-->', () => `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`)
    .replace('<!--QUE_SALE-->', () => mdAHtml(queSale()))
        .replace('<!--REGLAS-->', () => mdAHtml(reglas()))
    .replace('<!--PREGUNTAS-->', () => preguntas)
    .replace('<!--ADVIENTO-->', esc(L.conUtm(L.ADVIENTO, 'pagina'))).replace('<!--ADVIENTO_DESPUES-->', esc(L.ADVIENTO_DESPUES))
    .replaceAll('<!--PAGINA-->', L.PAGINA)
    .replaceAll('<!--EJEMPLO-->', L.EJEMPLO)
    .replaceAll('<!--WEB_ES-->', esc(L.conUtm(L.WEB_ES, 'pagina')))
    .replaceAll('<!--REPO-->', L.REPO)
    .replaceAll('<!--REPO_CORTO-->', L.REPO.replace('https://', ''))
    .replace('<!--FRASE-->', esc(L.FRASE))
    .replace('<!--FAVICON-->', dataSvg(rd('favicon.svg')))
    .replace('<!--GIMBAL-->', dataSvg(rd('gimbal-fondo.svg')))
    .replace('<!--LOCKUP-->', A.lockupInk)
    .replace('/*FONTS*/', () => rd('fonts.css'))
    .replace('/*CSS*/', () => rd('estilo.css'))
    .replace('<!--SCRIPTS-->', () => script(app));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const docs = path.join(raiz, 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const html = buildPage();
  fs.writeFileSync(path.join(docs, 'index.html'), html);
  console.log(`docs/index.html (${Math.round(html.length / 1024)} KB)`);
  fs.writeFileSync(path.join(docs, L.EJEMPLO), ejemplo());
  console.log(`docs/${L.EJEMPLO}`);
  fs.writeFileSync(path.join(docs, 'llms.txt'), llmsTxt());
  console.log('docs/llms.txt');
}
