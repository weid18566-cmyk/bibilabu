import fs from 'node:fs/promises';
import path from 'node:path';

const projectRoot = path.resolve(process.cwd());
const distDir = path.join(projectRoot, 'dist');
const distHtmlPath = path.join(distDir, 'index.html');

const html = await fs.readFile(distHtmlPath, 'utf8');

const cssHrefs = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g)].map(m => m[1]);
const scriptSrcs = [...html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"[^>]*><\/script>/g)].map(m => m[1]);

const readAsset = async (assetRef) => {
  const rel = assetRef.replace(/^\.\//, '');
  const abs = path.join(distDir, rel);
  return fs.readFile(abs, 'utf8');
};

const cssContents = await Promise.all(cssHrefs.map(readAsset));
const jsContents = await Promise.all(scriptSrcs.map(readAsset));

const escapeForInline = (s, closeTag) => s.replaceAll(closeTag, closeTag.replace('/', '\\/'));

const inlined = html
  .replace(/<link[^>]+rel="stylesheet"[^>]+href="[^"]+"[^>]*>\s*/g, '')
  .replace(/<script[^>]+type="module"[^>]+src="[^"]+"[^>]*><\/script>\s*/g, '')
  .replace(
    /<\/head>/,
    `${cssContents.map(c => `<style>${escapeForInline(c, '</style>')}</style>`).join('')}\n</head>`
  )
  .replace(
    /<\/body>/,
    `${jsContents.map(j => `<script type="module">${escapeForInline(j, '</script>')}</script>`).join('')}\n</body>`
  );

const outPath = path.join(projectRoot, '给老师查看-单文件.html');
await fs.writeFile(outPath, inlined, 'utf8');

console.log(`Wrote: ${outPath}`);
