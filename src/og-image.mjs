// Dibuja las dos imágenes que no salen de la página: `docs/og.png` (1200 × 630, la que enseñan las redes y los
// buscadores al enlazar la página) y `docs/img/repo.png` (1280 × 640, la vista previa del repo en GitHub, que se
// sube a mano en Ajustes). Las dos llevan tres páginas del cuento de `ejemplo/`, con sus propias ilustraciones: la
// portada, la ventana y la del sol.
// Sin dependencias: monta una página con las tipografías y los logos del repo y la fotografía con el Chrome (o
// Edge) del equipo en modo headless. Solo hace falta volver a lanzarlo si cambia el texto, la marca o el ejemplo:
//   node src/og-image.mjs            (o CHROME=<ruta al navegador> node src/og-image.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8');
const docs = path.join(here, '..', 'docs');
const ASSETS = new Function('window', rd('assets.js') + '; return window.ASSETS;')({});
const b64 = (buf, tipo) => `data:${tipo};base64,${Buffer.from(buf).toString('base64')}`;
// Los colores de la página (`estilo.css`): papel, tinta y un solo acento.
const TINTA = '#1A1714', PAPEL = '#F2EDE6', APAGADO = '#6B6560', RAYA = '#DCD4C9', ACENTO = '#C4693A';
const gimbal = b64(rd('gimbal-fondo.svg').replace(/color="[^"]+"/, `color="${ACENTO}"`), 'image/svg+xml');

// Del cuento de ejemplo: sus colores, sus piezas (los <symbol> y filtros) y tres ilustraciones.
const cuento = fs.readFileSync(path.join(here, '..', 'ejemplo', 'cuento.html'), 'utf8').replace(/\r\n/g, '\n');
const raiz = (cuento.match(/:root\s*{[^}]+}/) || [])[0];
const piezas = (cuento.match(/<svg class="piezas"[\s\S]*?<\/svg>/) || [])[0];
const paginas = [...cuento.matchAll(/<section class="pagina[^"]*"[^>]*aria-label="([^"]+)"[^>]*>\s*(<svg[\s\S]*?<\/svg>)/g)].map((m) => ({ nombre: m[1], svg: m[2] }));
const elegir = (n) => { const p = paginas.find((x) => x.nombre === n); if (!p) throw new Error(`El ejemplo ya no tiene «${n}»`); return p.svg; };
if (!raiz || !piezas) throw new Error('El ejemplo ya no tiene :root o las piezas como se esperaba');
const tres = [elegir('Portada'), elegir('Página 1'), elegir('Página 6')];

// `k` escala todo desde el lienzo de 1200 × 630.
const html = (w, h) => { const k = w / 1200, px = (n) => `${Math.round(n * k)}px`; return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${rd('fonts.css')}
${raiz}
*{margin:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:${PAPEL}}
.c{position:relative;width:${w}px;height:${h}px;padding:${px(52)} ${px(72)};color:${TINTA};font-family:Inter,sans-serif;overflow:hidden;
  background-image:linear-gradient(rgba(26,23,20,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(26,23,20,.045) 1px,transparent 1px);background-size:${px(72)} ${px(72)}}
.bg{position:absolute;width:${px(760)};height:${px(760)};right:${px(-270)};top:${px(-40)};opacity:.07}
.mk{position:absolute;width:${px(34)};height:${px(34)};border-color:rgba(26,23,20,.35);border-style:solid;border-width:0}
.tl{top:${px(24)};left:${px(24)};border-top-width:1px;border-left-width:1px}.tr{top:${px(24)};right:${px(24)};border-top-width:1px;border-right-width:1px}
.bl{bottom:${px(24)};left:${px(24)};border-bottom-width:1px;border-left-width:1px}.br{bottom:${px(24)};right:${px(24)};border-bottom-width:1px;border-right-width:1px}
header img{position:relative;height:${px(34)}}
.mono{position:relative;margin-top:${px(58)};font-family:"Space Mono",monospace;font-size:${px(16)};letter-spacing:.18em;text-transform:uppercase;color:${APAGADO}}
h1{position:relative;margin-top:${px(18)};font-family:"Source Serif 4",serif;font-weight:700;font-size:${px(58)};line-height:1.06;letter-spacing:-.01em;max-width:${px(520)}}
h1 em{font-style:normal;color:${ACENTO}}
p.sub{position:relative;margin-top:${px(22)};font-size:${px(22)};line-height:1.4;color:${APAGADO};max-width:${px(500)}}
.url{position:absolute;left:${px(72)};bottom:${px(50)};font-family:"Space Mono",monospace;font-weight:700;font-size:${px(18)};letter-spacing:.06em;color:${ACENTO}}
.pag{position:absolute;width:${px(350)};padding:${px(9)};background:#fbf6ee;border:1px solid ${RAYA}}
.pag svg{display:block;width:100%;height:auto}
.p1{right:${px(300)};top:${px(60)};transform:rotate(-4deg)}
.p2{right:${px(64)};top:${px(118)};transform:rotate(3.5deg)}
.p0{right:${px(170)};top:${px(318)};transform:rotate(-1.5deg)}
.piezas{position:absolute;width:0;height:0;overflow:hidden}
</style></head><body>${piezas}<div class="c">
<img class="bg" src="${gimbal}" alt="">
<i class="mk tl"></i><i class="mk tr"></i><i class="mk bl"></i><i class="mk br"></i>
<header><img src="${ASSETS.lockupInk}" alt="Cardan School"></header>
<p class="mono">Un cuento para regalar</p>
<h1>Un regalo que no se compra: <em>un cuento escrito contigo.</em></h1>
<p class="sub">Lo dibuja tu asistente; la dedicatoria, tú.</p>
<span class="url">www.cardanschool.com</span>
<div class="pag p1">${tres[1]}</div><div class="pag p2">${tres[2]}</div><div class="pag p0">${tres[0]}</div>
</div></body></html>`; };

const browsers = [process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const browser = browsers.find((b) => b && fs.existsSync(b));
if (!browser) { console.error('No encuentro Chrome ni Edge: pásame la ruta con CHROME=<ruta>.'); process.exit(1); }

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cuento-og-'));
fs.mkdirSync(path.join(docs, 'img'), { recursive: true });
for (const [w, h, out] of [[1200, 630, path.join(docs, 'og.png')], [1280, 640, path.join(docs, 'img', 'repo.png')]]) {
  const page = path.join(dir, `${w}.html`);
  fs.writeFileSync(page, html(w, h));
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--user-data-dir=${path.join(dir, 'perfil')}`,
    `--screenshot=${out}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log(`${w} × ${h} → ${path.relative(path.join(here, '..'), out)}`);
}
fs.rmSync(dir, { recursive: true, force: true });
