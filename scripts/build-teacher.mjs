import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const projectRoot = path.resolve(process.cwd());
const outDir = path.join(projectRoot, 'dist-teacher-build');
const outHtml = path.join(projectRoot, '给老师查看-可双击.html');

const run = (file, args) =>
  new Promise((resolve, reject) => {
    execFile(file, args, { cwd: projectRoot, shell: true }, (err, stdout, stderr) => {
      if (err) reject(Object.assign(err, { stdout, stderr }));
      else resolve({ stdout, stderr });
    });
  });

await run('npx', ['vite', 'build', '--config', 'vite.teacher.config.js']);

const entries = await fs.readdir(outDir, { withFileTypes: true });
const jsFile = entries.find(e => e.isFile() && e.name === 'app.js')?.name;
const cssFile = entries.find(e => e.isFile() && e.name.endsWith('.css'))?.name;

if (!jsFile) throw new Error('Teacher build did not produce app.js');

const js = await fs.readFile(path.join(outDir, jsFile), 'utf8');
const css = cssFile ? await fs.readFile(path.join(outDir, cssFile), 'utf8') : '';

const escapeInline = (s, closeTag) => {
  const escapedClose = closeTag.replace('/', '\\/');
  let out = s.replaceAll(closeTag, escapedClose);
  if (closeTag === '</script>') out = out.replaceAll('</script', '<\\/script');
  if (closeTag === '</style>') out = out.replaceAll('</style', '<\\/style');
  return out;
};

const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>悠厨课程展示</title>
    ${css ? `<style>${escapeInline(css, '</style>')}</style>` : ''}
  </head>
  <body>
    <div id="root"></div>
    <script>${escapeInline(js, '</script>')}</script>
  </body>
</html>
`;

await fs.writeFile(outHtml, html, 'utf8');
console.log(`Wrote: ${outHtml}`);
