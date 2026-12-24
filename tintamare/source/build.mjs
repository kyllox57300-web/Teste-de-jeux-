// node tintamare/source/build.mjs → écrit tintamare/index.html (un seul fichier autonome)
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const d = new URL('.', import.meta.url), f = n => r(new URL(n, d), 'utf8');
const font = r(new URL('assets/bricolage-grotesque-latin-wght-normal.woff2', d)).toString('base64');
const js = ['core.js','art.js','audio.js','main.js'].map(f).join('\n');
w(new URL('../index.html', d), f('page.html').replace('__CSS__', () => f('style.css').replace('__FONT__', () => font)).replace('__JS__', () => js));
