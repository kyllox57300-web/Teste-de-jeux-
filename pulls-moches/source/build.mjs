// node pulls-moches/source/build.mjs → écrit pulls-moches/index.html (un seul fichier autonome)
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const d = new URL('.', import.meta.url), f = n => r(new URL(n, d), 'utf8');
const b = n => r(new URL(`assets/grandstander-latin-${n}-normal.woff2`, d)).toString('base64');
const js = ['tricot.js', 'audio.js', 'textes.js', 'base.js', 'jeux.js', 'main.js'].map(f).join('\n');
const css = f('style.css').replace('__F600__', () => b(600)).replace('__F800__', () => b(800));
w(new URL('../index.html', d), f('page.html').replace('__CSS__', () => css).replace('__JS__', () => js));
