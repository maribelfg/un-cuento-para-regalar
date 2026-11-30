// El cuento de ejemplo cumple lo que pide AGENTS.md: sin nada de fuera, de 6 a 10 páginas con dibujo y texto,
// dibujos con descripción y sin texto dentro, cuatro colores como mucho, personajes reutilizados, la dedicatoria
// para cambiar y el pie. Y nada de obras que ya existen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'ejemplo', 'cuento.html'), 'utf8').replace(/\r\n/g, '\n');
// El pie enlaza la web de la escuela diciendo que viene de un cuento. Es el único enlace del archivo, y no carga nada.
const ENLACE = 'https://www.cardanschool.com/es?utm_source=un-cuento-para-regalar&amp;utm_medium=cuento&amp;utm_campaign=adviento-2026';
const PIE = `Hecho con Un cuento para regalar · Cardan School · <a href="${ENLACE}">www.cardanschool.com</a>`;

const paginas = [...html.matchAll(/<section class="pagina[^"]*"[^>]*aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)]
  .map((m) => ({ nombre: m[1], cuerpo: m[2] }));
const historia = paginas.filter((p) => /^Página \d+$/.test(p.nombre));

test('no carga nada de fuera: ni scripts, ni estilos, ni imágenes, ni letras', () => {
  assert.doesNotMatch(html, /<script[^>]+src=/i, 'script de fuera');
  assert.doesNotMatch(html, /<link[^>]+rel="?stylesheet/i, 'hoja de estilos de fuera');
  assert.doesNotMatch(html, /@import|url\(\s*["']?https?:/i, 'algo importado de fuera');
  assert.doesNotMatch(html, /src="https?:/i, 'una imagen o un script de fuera');
  // Un enlace no carga nada; aun así, solo hay uno, el del pie, y va a la web de la escuela con su marca de origen.
  assert.deepEqual([...html.matchAll(/href="(https?:[^"]+)"/gi)].map((m) => m[1]), [ENLACE], 'el único enlace es el del pie');
});

test('portada, de 6 a 10 páginas de historia y la dedicatoria al final', () => {
  assert.equal(paginas[0].nombre, 'Portada');
  assert.equal(paginas.at(-1).nombre, 'Dedicatoria');
  assert.ok(historia.length >= 6 && historia.length <= 10, `${historia.length} páginas de historia`);
  assert.equal(historia.length, paginas.length - 2, 'entre la portada y la dedicatoria solo hay páginas de historia');
});

test('cada página de la historia tiene su dibujo, con descripción y sin texto dentro, y su texto', () => {
  for (const p of [paginas[0], ...historia]) {
    const svg = p.cuerpo.match(/<svg ([^>]*)>([\s\S]*?)<\/svg>/);
    assert.ok(svg, `${p.nombre}: sin dibujo`);
    assert.match(svg[1], /viewBox="0 0 400 260"/, `${p.nombre}: viewBox`);
    assert.match(svg[1], /role="img"/, `${p.nombre}: role="img"`);
    const etiqueta = svg[1].match(/aria-label="([^"]+)"/);
    assert.ok(etiqueta && etiqueta[1].length >= 20, `${p.nombre}: sin descripción del dibujo`);
    assert.doesNotMatch(svg[2], /<text\b/, `${p.nombre}: texto dentro del dibujo`);
  }
  for (const p of historia) {
    const texto = (p.cuerpo.match(/<p>([^<]+)<\/p>/) || [])[1];
    assert.ok(texto && texto.trim().length > 10, `${p.nombre}: sin texto`);
  }
});

test('cuatro colores como mucho, más papel y tinta, y los dibujos solo los usan a ellos', () => {
  const raiz = html.match(/:root\s*{([^}]+)}/)[1];
  const vars = [...raiz.matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,8})/gi)].map((m) => ({ nombre: m[1], color: m[2].toLowerCase() }));
  const colores = vars.filter((v) => !['papel', 'tinta'].includes(v.nombre));
  assert.ok(colores.length <= 4, `${colores.length} colores además de papel y tinta`);
  const tinta = vars.find((v) => v.nombre === 'tinta').color;
  const dibujos = [...html.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]).join('\n');
  for (const [, , valor] of dibujos.matchAll(/(fill|stroke|flood-color)="([^"]+)"/g)) {
    const ok = valor === 'none' || /^var\(--(papel|tinta|[a-d])\)$/.test(valor) || valor.toLowerCase() === tinta || /^url\(#/.test(valor);
    assert.ok(ok, `color fuera de la paleta en un dibujo: ${valor}`);
  }
});

test('el personaje se dibuja una vez y se reutiliza en varias páginas', () => {
  const simbolos = [...html.matchAll(/<symbol id="([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(simbolos.length > 0, 'sin símbolos');
  const usos = Object.fromEntries(simbolos.map((s) => [s, historia.filter((p) => p.cuerpo.includes(`href="#${s}"`)).length]));
  assert.ok(Object.values(usos).some((n) => n >= 3), `ningún personaje sale en 3 páginas o más: ${JSON.stringify(usos)}`);
});

test('la dedicatoria se cambia a mano y lleva el pie', () => {
  const ded = paginas.at(-1).cuerpo;
  assert.match(ded, /<!-- CAMBIA AQUÍ:[\s\S]*?-->\s*\n\s*<p>[^<]+<\/p>/,'el comentario CAMBIA AQUÍ va justo encima de la dedicatoria');
  assert.ok(ded.includes(PIE));
});

// Obras, personajes y estudios que no pueden aparecer en un cuento de ejemplo. No es la lista entera: es la
// comprobación de que el ejemplo no tira de ninguna de las más conocidas.
const AJENOS = /frozen|elsa|disney|pixar|dreamworks|ghibli|totoro|peppa|pok[eé]mon|pikachu|harry potter|hogwarts|mickey|minnie|bluey|paw patrol|patrulla canina|spider-?man|barbie|shrek|nemo|toy story|winnie|gruffalo|pep[ae] pig/i;
test('el ejemplo no usa personajes ni mundos de obras que existen', () => {
  const m = html.match(AJENOS);
  assert.equal(m, null, `aparece «${m && m[0]}»`);
});
