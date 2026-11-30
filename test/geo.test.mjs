// Lo que leen buscadores, asistentes y redes: llms.txt, los datos estructurados y la imagen de los enlaces. Y los
// enlaces cruzados con el calendario de adviento y con las otras herramientas abiertas de la escuela.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, llmsTxt, jsonLd, faq, OG, TITULO, DESCRIPCION, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const f = (iso) => { const [a, m, d] = iso.split('-').map(Number); return { a, m, d }; };
const medidas = (...p) => { const b = fs.readFileSync(path.join(root, ...p)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
// El día sale de logica.js (DIA): si cambia, estos tests dicen qué textos lo repiten.
const DIA = L.DIA;

test('docs/llms.txt está al día (si falla: npm run build) y cuenta qué es, la frase y las reglas', () => {
  const txt = rd('docs', 'llms.txt');
  assert.equal(txt, llmsTxt());
  assert.ok(txt.startsWith('# Un cuento para regalar\n\n> Un cuento para regalar es una herramienta de código abierto (MIT) de Cardan School'));
  for (const t of [L.FRASE, L.REPO, L.PAGINA, `${L.PAGINA}${L.EJEMPLO}`, 'ejemplo/cuento.html', 'un solo archivo HTML', 'no copia personajes, mundos',
    'solo su nombre de pila o un apodo', 'ninguna foto suya', 'no carga nada de internet', 'CAMBIA AQUÍ', 'Licencia: MIT', 'YOUR AI-NATIVE SCHOOL',
    '## Preguntas frecuentes', '## In English']) assert.ok(txt.includes(t), `llms.txt: falta «${t}»`);
});

test('título, descripción y dirección canónica', () => {
  const html = buildPage();
  assert.ok(html.includes(`<title>${TITULO}</title>`) && TITULO.length <= 70, `el título mide ${TITULO.length}`);
  assert.ok(html.includes(`<meta name="description" content="${DESCRIPCION}">`) && DESCRIPCION.length >= 110 && DESCRIPCION.length <= 200, `la descripción mide ${DESCRIPCION.length}`);
  assert.ok(html.includes(`<link rel="canonical" href="${L.PAGINA}">`) && html.includes(`<meta property="og:url" content="${L.PAGINA}">`));
  assert.equal(L.PAGINA, 'https://cardanschool.github.io/un-cuento-para-regalar/');
  assert.ok(html.includes('<html lang="es">'));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, 'un solo titular');
});

test('los datos estructurados: aplicación, código, organización y preguntas frecuentes', () => {
  const html = buildPage();
  const m = /<script type="application\/ld\+json">(.+?)<\/script>/s.exec(html);
  assert.ok(m, 'la página lleva JSON-LD');
  const ld = JSON.parse(m[1]);
  assert.deepEqual(ld, JSON.parse(JSON.stringify(jsonLd())));
  const de = (tipo) => ld['@graph'].find((n) => n['@type'] === tipo);
  for (const tipo of ['WebApplication', 'SoftwareSourceCode', 'Organization', 'FAQPage']) assert.ok(de(tipo), `falta ${tipo}`);
  assert.equal(de('WebApplication').url, L.PAGINA);
  assert.equal(de('WebApplication').image, OG.url);
  assert.equal(de('SoftwareSourceCode').codeRepository, L.REPO);
  assert.equal(de('SoftwareSourceCode').version, JSON.parse(rd('package.json')).version);
  assert.equal(de('Organization').name, 'Cardan School');
  assert.equal(de('WebApplication').publisher['@id'], de('Organization')['@id']);
  const qs = faq();
  assert.ok(qs.length >= 5 && qs.length <= 8, `hay ${qs.length} preguntas y son de 5 a 8`);
  assert.deepEqual(de('FAQPage').mainEntity.map((q) => q.name), qs.map((q) => q.q));
  for (const { q, a } of qs) {
    assert.ok(/^¿.+\?$/.test(q) && a.length > 40 && !/\]\(|`|\*\*/.test(a), `respuesta en texto plano: ${q}`);
    assert.ok(html.includes(`<h3>${q}</h3>`), `la página no enseña «${q}»`);
  }
});

test('lo que dicen las preguntas frecuentes es lo que dice AGENTS.md', () => {
  const a = rd('AGENTS.md').replace(/\s+/g, ' '), todo = faq().map((q) => `${q.q} ${q.a}`).join(' ');
  for (const t of ['un cuento corto e ilustrado para alguien', 'un niño, su pareja, un amigo, su madre', 'un solo archivo HTML', 'se imprime, una página por hoja',
    'apel recortado', 'razo', 'eométrico', 'uatro colores como mucho', 'de cosas, sitios o animales', 'no puedes copiar algo que ya existe',
    'propón una idea propia que recoja lo que le gusta de eso', 'su nombre de pila o un apodo', 'nunca sus apellidos, su colegio ni dónde vive',
    'No uses fotos de niños, aunque te las pase', 'el título y el cuento en texto, página por página', 'el Bloc de notas vale', 'CAMBIA AQUÍ', '«Guardar como PDF»',
    'la portada o una página sin el nombre del niño']) {
    const enFaq = t.replace('su pareja', 'tu pareja').replace('su madre', 'tu madre').replace('no puedes copiar algo que ya existe', 'No copia personajes, mundos, títulos ni la estética')
      .replace('propón una idea propia que recoja lo que le gusta de eso', 'te propone una idea propia que recoja lo que te gusta de eso')
      .replace('No uses fotos de niños, aunque te las pase', 'No usa fotos de niños, aunque se las pases').replace('su nombre de pila', 'su nombre de pila')
      .replace('la portada o una página sin el nombre del niño', 'la portada o una página sin su nombre');
    assert.ok(a.includes(t), `AGENTS.md ya no dice «${t}»`);
    assert.ok(todo.includes(enFaq), `las preguntas frecuentes no dicen «${enFaq}»`);
  }
  assert.ok(todo.includes(L.FRASE), 'la frase, tal cual');
  assert.doesNotMatch(todo, /gratis|descuento|oferta/i, 'no se vende por precio');
});

test('la imagen de los enlaces es horizontal, con sus medidas, su texto y su idioma', () => {
  const html = buildPage();
  for (const t of [`<meta property="og:image" content="${L.PAGINA}og.png">`, '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="', '<meta property="og:locale" content="es_ES">',
    `<meta name="twitter:image" content="${L.PAGINA}og.png">`, '<meta name="twitter:card" content="summary_large_image">']) assert.ok(html.includes(t), `falta ${t}`);
  assert.ok(!/<!--[A-Z_]+-->/.test(html), 'no queda ningún hueco sin rellenar');
  assert.deepEqual(medidas('docs', 'og.png'), [OG.ancho, OG.alto], 'docs/og.png: node src/og-image.mjs');
  assert.deepEqual(medidas('docs', 'img', 'repo.png'), [1280, 640], 'docs/img/repo.png: node src/og-image.mjs');
  // La imagen usa tres páginas del cuento por su nombre: tienen que seguir ahí.
  const c = rd('ejemplo', 'cuento.html');
  for (const n of ['Portada', 'Página 1', 'Página 6']) assert.ok(c.includes(`aria-label="${n}"`), `og-image.mjs no encontraría «${n}»`);
});

test(`el calendario de adviento: día ${DIA}; la línea del pie y la del último mensaje cambian después del 25/12/2026`, () => {
  const durante = L.lineaAdviento(f('2026-12-25')), despues = L.lineaAdviento(f('2026-12-26'));
  assert.equal(`${durante.texto}${durante.enlace}`, `Día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en www.cardanschool.com/adviento`);
  assert.equal(`${despues.texto}${despues.enlace}`, 'Forma parte del calendario de adviento 2026 de Cardan School');
  const html = buildPage(), pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.ok(pie.indexOf('Hecho con Un cuento para regalar') < pie.indexOf('id="adviento"'), 'la línea va debajo del crédito');
  assert.match(pie, new RegExp(`<p class="adviento" id="adviento"><a href="[^"]+">${L.ADVIENTO_DESPUES}</a>\\.</p>`), 'sin JavaScript queda el texto que no caduca');
  // El último mensaje (paso 6), una vez, y nunca dentro del cuento
  const a = rd('AGENTS.md'), plano = a.replace(/\s+/g, ' ').replace(/\]\([^)]+\)/g, ']');
  assert.ok(plano.includes(`Hasta el 25 de diciembre de 2026: «Un cuento para regalar es el día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en [www.cardanschool.com/adviento]»`));
  assert.ok(plano.includes('Desde el 26 de diciembre de 2026: «Un cuento para regalar forma parte del calendario de adviento 2026 de Cardan School: [www.cardanschool.com/adviento]»'));
  assert.ok(plano.includes('nunca dentro del cuento, y una sola vez'));
  const desde = a.indexOf('## 6. Al terminar'), hasta = a.indexOf('## Lo que no debes hacer');
  assert.equal(a.match(/calendario de adviento/g).length, 2);
  assert.ok(a.indexOf('calendario de adviento') > desde && a.lastIndexOf('calendario de adviento') < hasta, 'solo en el último mensaje');
  assert.ok(!rd('ejemplo', 'cuento.html').includes('calendario de adviento'), 'el cuento de ejemplo no lleva la línea');
});

test('los enlaces cruzados: el calendario, Builder Recap y Platón, y ningún otro repo', () => {
  const readme = rd('README.md'), llms = rd('docs', 'llms.txt'), ld = jsonLd()['@graph'];
  const mas = readme.slice(readme.indexOf('## Más herramientas de Cardan School'));
  assert.ok(readme.trimEnd().endsWith(mas.trimEnd()) && mas.length > 40, 'el README acaba con «Más herramientas de Cardan School»');
  for (const txt of [mas, llms]) assert.ok(txt.includes(L.BUILDER_RECAP) && txt.includes(L.PLATON) && txt.includes(L.ADVIENTO_VISIBLE) && txt.includes(L.ADVIENTO));
  assert.ok(mas.replace(/\s+/g, ' ').includes(`Un cuento para regalar es el día ${DIA}`));
  assert.ok(llms.includes(`día ${DIA} del calendario de adviento 2026 de Cardan School`));
  assert.ok(readme.includes(L.PAGINA), 'el README enlaza la página');
  assert.equal(ld.find((n) => n['@type'] === 'WebApplication').isPartOf.url, L.ADVIENTO);
  assert.deepEqual(ld.find((n) => n['@type'] === 'ItemList').itemListElement.map((i) => i.url), [L.REPO, L.BUILDER_RECAP, L.PLATON], 'solo herramientas que ya son públicas');
  assert.deepEqual(ld.find((n) => n['@type'] === 'WebApplication').sameAs, [L.REPO]);
  const todo = { 'README.md': readme, 'docs/llms.txt': llms, 'AGENTS.md': rd('AGENTS.md'), 'docs/index.html': buildPage() };
  for (const [nombre, txt] of Object.entries(todo)) {
    for (const r of txt.match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) assert.ok([L.REPO, L.BUILDER_RECAP, L.PLATON].includes(`https://${r}`), `${nombre} enlaza otro repo: ${r}`);
    for (const u of txt.match(/[\w.]*cardanschool\.com\/adviento/g) || []) assert.equal(u, L.ADVIENTO_VISIBLE, `${nombre}: el calendario, con www`);
  }
  for (const r of [L.BUILDER_RECAP, L.PLATON]) assert.ok(!rd('AGENTS.md').includes(r), 'AGENTS.md no enlaza otras herramientas');
});
