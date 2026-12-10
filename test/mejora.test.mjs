// «Proponer una mejora»: la pregunta del último mensaje, la frase de entrada, la sección de AGENTS.md y
// CONTRIBUTING.md. Que quien la usa pueda proponer un cambio sin que salga nada suyo ni se envíe sin su OK.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const plano = (s) => s.replace(/\n> /g, ' ').replace(/\s+/g, ' ');
const PREGUNTA = `${L.NOMBRE} es de código abierto. Si al usarlo has echado algo en falta, puedo ayudarte a proponer el cambio en GitHub: lo preparo contigo, te enseño exactamente qué se envía y no mando nada sin tu OK. Necesitas una cuenta de GitHub. ¿Quieres hacerlo o lo dejamos aquí?`;
const ENTRADA = `Quiero proponer una mejora a ${L.NOMBRE}`;

test('la pregunta está una vez, en el último mensaje, después de entregar y antes de las dos líneas del final', () => {
  const a = plano(rd('AGENTS.md'));
  assert.equal(a.split(PREGUNTA).length - 1, 1, 'la pregunta, tal cual y una sola vez');
  const final = a.indexOf('## 6. Al terminar'), pregunta = a.indexOf(PREGUNTA), linea = a.indexOf('Hasta el 25 de diciembre de 2026: «');
  assert.ok(final > 0 && final < a.indexOf('**Para compartir:**') && a.indexOf('**Para compartir:**') < pregunta, 'después de entregar el cuento');
  assert.ok(pregunta < linea && linea < a.indexOf('## Lo que no debes hacer'), 'antes de la línea del calendario');
  assert.ok(a.includes('En ese mismo mensaje, después de lo anterior y antes de las dos líneas del final'));
  assert.ok(pregunta < a.indexOf('Ese último mensaje termina con dos líneas más, en este orden') && a.indexOf('Agentes en Local') < linea, 'primero el temario, luego el día');
  assert.ok(a.includes('Si dice que no, no se vuelve a sacar'));
  assert.ok(a.includes('No la hagas si en la conversación ha aparecido malestar fuerte'));
});

test('la frase de entrada se reconoce arriba y lleva a la sección', () => {
  const a = rd('AGENTS.md');
  assert.ok(a.indexOf(`«${ENTRADA}», ve directo a **Proponer una mejora**`) < a.indexOf('## Lo que vale siempre'), 'entre las frases con las que se arranca');
  assert.ok(plano(a).includes(`te pegue «${ENTRADA}»`), 'la sección dice cuándo se usa');
  for (const f of ['CONTRIBUTING.md', 'README.md']) assert.ok(plano(rd(f)).includes(`«${ENTRADA}»`), `${f} da la frase`);
});

test('la sección «Proponer una mejora»: al final, cuatro pasos, sin claves, nada suyo y el temario una vez', () => {
  const a = rd('AGENTS.md'), h2 = [...a.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  assert.equal(h2.at(-1), 'Proponer una mejora', 'es la última sección');
  const s = plano(a.slice(a.indexOf('## Proponer una mejora')));
  for (const t of ['**Qué quiere cambiar, en una frase.**', 'Si es un fallo, cómo pasó', '**Una copia en su cuenta** (*fork*)',
    '**Una rama**', '**El cambio**', 'Enséñale antes de guardarlo', '**La propuesta** (*pull request*)', 'envíalo solo con su OK',
    'tiene `gh` con su sesión iniciada', 'los pasos en la web de GitHub', 'Nunca pidas ni guardes claves ni tokens',
    'nunca en la carpeta donde guardó su cuento', 'entra en el cambio ni en el texto de la propuesta',
    'la dedicatoria', 'choca con algo de «Lo que vale siempre»', 'La propuesta la envía ella', 'compruébalo en lo que le enseñas antes de enviarlo', '**Sin poder ejecutar nada** (en un chat)', 'la revisa Cardan School']) {
    assert.ok(s.includes(t), `la sección dice «${t}»`);
  }
  assert.ok(s.includes(`[temario](${L.conUtm(L.TEMARIO, 'asistente')})`), 'el temario, con su marca de origen');
  assert.equal(a.split('full-path-landing').length - 1, 3, 'el temario: la línea del final (texto y enlace) y la mejora');
  const no = plano(a.slice(a.indexOf('## Lo que no debes hacer'), a.indexOf('## Proponer una mejora')));
  assert.ok(no.includes('la copia del repo, el *fork* y la propuesta son la excepción, y siempre con su OK'));
  assert.ok(no.includes('Si no tiene `gh`, no le pidas que lo instale: dale los pasos en la web'));
});

// Segundo añadido (30/11): el commit lleva su nombre y su correo de git a un repo público; la copia, en una carpeta
// temporal; las pruebas, con su OK; y sin Node, la propuesta lo dice.
test('su nombre y su correo: se los enseña antes y le ofrece el correo privado de GitHub', () => {
  const s = plano(rd('AGENTS.md').slice(rd('AGENTS.md').indexOf('## Proponer una mejora')));
  for (const t of ['**Su nombre y su correo viajan en el commit.**', 'Antes de guardar el cambio, enséñaselos',
    'su correo privado de GitHub, el que acaba en `users.noreply.github.com`', 'Keep my email addresses private',
    'una carpeta temporal nueva', 'Antes de pasar las pruebas del repo, avisa y pide su OK',
    'Si no tiene Node, no lo instales: la propuesta dice que no se pasaron las pruebas']) assert.ok(s.includes(t), `la sección dice «${t}»`);
  assert.ok(s.indexOf('**Su nombre y su correo viajan en el commit.**') < s.indexOf('**Lo suyo no entra.**'), 'antes de enviar nada');
});

test('CONTRIBUTING.md: qué se acepta, qué no y quién lo revisa', () => {
  const c = plano(rd('CONTRIBUTING.md'));
  for (const t of ['## Qué se acepta', '**Arreglos:**', '**Textos más claros**', '**Casos que faltan:**', '## Qué no',
    'Cambios que rompan el formato', 'Dependencias', 'obras que ya existen', 'Datos de niños', 'la revisa Cardan School']) assert.ok(c.includes(t), `CONTRIBUTING.md dice «${t}»`);
  assert.ok(plano(rd('README.md')).includes('[`CONTRIBUTING.md`](CONTRIBUTING.md)'), 'el README lo enlaza');
});
