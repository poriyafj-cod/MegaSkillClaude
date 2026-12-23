// npm run build           → HTML + CSS + JS in this folder (it is the deploy root)
// npm run build -- --check → fails if the committed output is not what the sources produce
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as esbuild from 'esbuild';
import {pages} from './src/pages.mjs';
import {products, site} from './src/site.mjs';

const root = path.dirname(fileURLToPath(import.meta.url)), check = process.argv.includes('--check');
const at = (f) => path.join(root, f), hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);

// Three.js ships WebXR and shader comments we never use; dropping them saves real kilobytes.
const slim = {name: 'slim-three', setup(b) {
  b.onResolve({filter: /^three$/}, () => ({path: at('node_modules/three/src/Three.js'), sideEffects: false}));
  b.onLoad({filter: /WebXRManager\.js$/}, () => ({contents: `import {EventDispatcher} from '../../core/EventDispatcher.js';
export class WebXRManager extends EventDispatcher{constructor(){super();this.enabled=false;this.isPresenting=false;this.cameraAutoUpdate=true}setAnimationLoop(){}dispose(){}getEnvironmentBlendMode(){}hasDepthSensing(){return false}getDepthSensingMesh(){return null}getCamera(){}updateCamera(){}setUserCamera(){}getFoveation(){}setFoveation(){}getFrame(){}getSession(){return null}}`, loader: 'js'}));
  b.onLoad({filter: /ShaderChunk[/\\].*\.glsl\.js$/}, ({path: p}) => ({contents: readFileSync(p, 'utf8').replace(/`([\s\S]*?)`/g, (_, g) => '`' + g.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([;{}])\s*\/\/.*$/gm, '$1').replace(/^[ \t]+|[ \t]+$/gm, '').replace(/\n{2,}/g, '\n') + '`'), loader: 'js'}));
}};
const js = async (entry, plugins = []) => (await esbuild.build({entryPoints: [at(entry)], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, charset: 'utf8', legalComments: 'none', absWorkingDir: root, plugins})).outputFiles[0].text;

// Photos keep their names when they are rendered again, so their address carries a version and no one is served last week's.
const photos = createHash('sha256'); for (const f of readdirSync(at('assets/img')).sort()) photos.update(f).update(readFileSync(at(`assets/img/${f}`)));
const img = photos.digest('hex').slice(0, 8);

const out = {};
out['assets/js/app.js'] = (await js('src/app.js')).replaceAll('__IMG__', img);
out['assets/js/scene.js'] = '/* three.js r164 © three.js authors, MIT */\n' + await js('src/scene/index.js', [slim]);
out['assets/css/style.css'] = (await esbuild.transform(readFileSync(at('src/style.css'), 'utf8'), {loader: 'css', minify: true, charset: 'utf8', target: 'es2022'})).code;
const stamp = {__CSS__: hash(out['assets/css/style.css']), __APP__: hash(out['assets/js/app.js']), __SCENE__: hash(out['assets/js/scene.js'])};
for (const [f, html] of Object.entries(pages())) out[f] = html.replace(/__(CSS|APP|SCENE)__/g, (k) => stamp[k]).replace(/assets\/img\/[\w-]+\.(?:webp|jpg|png)/g, (u) => `${u}?v=${img}`);
const list = ['', 'shop', ...products.map((p) => `piece-${p.slug}`), 'about', 'contact', 'shipping', 'returns', 'privacy', 'terms'];
out['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /order\n${site.url ? `Sitemap: ${site.url}/sitemap.xml\n` : ''}`;
if (site.url) out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((u) => `<url><loc>${site.url}/${u}</loc></url>`).join('\n')}\n</urlset>\n`;

const stale = [];
for (const [f, text] of Object.entries(out)) {
  if (check) { if (!existsSync(at(f)) || readFileSync(at(f), 'utf8') !== text) stale.push(f); } else writeFileSync(at(f), text);
}
if (stale.length) { console.error(`خروجی قدیمی است؛ npm run build را اجرا کنید: ${stale.join(', ')}`); process.exit(1); }
console.log(check ? 'خروجی با سورس یکی است.' : `${Object.keys(out).length} فایل ساخته شد.`);
