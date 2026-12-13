import { build } from 'esbuild'
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
export async function site() {
  const read = (file) => readFile(file, 'utf8')
  const font = 'node_modules/@fontsource-variable/outfit/'
  const [template, css, mark, pkg, license, woff, bundle] = await Promise.all([
    read('site/index.html'),
    read('site/style.css'),
    read('site/mark.svg'),
    read('package.json'),
    read(font + 'LICENSE'),
    readFile(font + 'files/outfit-latin-wght-normal.woff2', 'base64'),
    build({
      entryPoints: ['site/app.js'],
      bundle: true,
      format: 'iife',
      minify: true,
      write: false,
      target: 'es2020',
      charset: 'utf8',
    }),
  ])
  return template
    .replaceAll('<!--LOGO-->', () => mark)
    .replaceAll('__VERSION__', JSON.parse(pkg).version)
    .replace('__ICON__', 'data:image/svg+xml,' + encodeURIComponent(mark))
    .replace('/*STYLE*/', () => '/* ' + license + ' */\n' + css.replace('__FONT__', woff))
    .replace('/*SCRIPT*/', () => bundle.outputFiles[0].text)
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = await site()
  await mkdir('public', { recursive: true })
  await Promise.all([
    writeFile('public/index.html', html),
    copyFile('site/og.png', 'public/og.png'),
    copyFile('preview.svg', 'public/preview.svg'),
  ])
  console.log('Built the page, sharing image and README preview in public/')
}
