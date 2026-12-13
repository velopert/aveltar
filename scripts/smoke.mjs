import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { mkdtemp, writeFile, rm, symlink, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = await mkdtemp(join(tmpdir(), 'aveltar-smoke-'))
const node = (args, cwd = dir) =>
  execFileSync(process.execPath, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
// A publish dry run propagates its flags into lifecycle scripts. These two local,
// offline operations still need a real tarball and a real fixture installation.
const npm = (args, cwd) => node([process.env.npm_execpath, ...args, '--dry-run=false'], cwd)
try {
  const [{ filename, files }] = JSON.parse(
    npm(['pack', '--json', '--ignore-scripts', '--pack-destination', dir], process.cwd()),
  )
  assert.deepEqual(files.map((f) => f.path).sort(), [
    'LICENSE',
    'README.md',
    'dist/index.cjs',
    'dist/index.d.cts',
    'dist/index.d.ts',
    'dist/index.js',
    'dist/react.cjs',
    'dist/react.d.cts',
    'dist/react.d.ts',
    'dist/react.js',
    'package.json',
    'preview.svg',
  ])
  await writeFile(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'aveltar-smoke', version: '1.0.0', private: true }),
  )
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', join(dir, filename)])
  for (const kind of ['m', 'c']) {
    const load =
      kind === 'm' ? "import {createAvatar} from 'aveltar'" : "const {createAvatar}=require('aveltar')"
    const svg = node([
      '--input-type=' + (kind === 'm' ? 'module' : 'commonjs'),
      '-e',
      load + ";console.log(createAvatar('smoke').toSvg())",
    ])
    assert.match(svg, /^<svg /)
    await writeFile(
      join(dir, 'check.' + kind + 'ts'),
      [
        "import {createAvatar, createBatch, type Character, type Avatar} from 'aveltar'",
        "const character:Character='cat'",
        "const user:Avatar=createAvatar('smoke',{character,shape:'circle'})",
        'const uri:string=user.toDataUri()',
        "createBatch('group',12,{exclude:[character]})",
        '// @ts-expect-error unknown character',
        "createAvatar('bad',{character:'missing'})",
      ].join('\n'),
    )
  }
  // The first pass above must work without React. Now supply the app's own peers.
  await mkdir(join(dir, 'node_modules/@types'), { recursive: true })
  for (const dep of ['react', 'react-dom', '@types/react']) {
    await symlink(resolve('node_modules', dep), join(dir, 'node_modules', dep), 'junction')
  }
  for (const kind of ['m', 'c']) {
    const load = kind === 'm'
      ? "import { Avatar } from 'aveltar/react'; import { createElement } from 'react'; import { renderToString } from 'react-dom/server'"
      : "const {Avatar}=require('aveltar/react'), {createElement}=require('react'), {renderToString}=require('react-dom/server')"
    const html = node([
      '--input-type=' + (kind === 'm' ? 'module' : 'commonjs'),
      '-e',
      load + ";console.log(renderToString(createElement(Avatar,{seed:'smoke'})))",
    ])
    assert.match(html, /^<svg /)
    await writeFile(join(dir, 'react.' + kind + 'ts'), [
      "import { Avatar, type AvatarProps } from 'aveltar/react'",
      "import { createElement } from 'react'",
      "const props: AvatarProps = {seed:'ada', version:'v1', size:48, className:'portrait', shape:'circle'}",
      "createElement(Avatar, props)",
      "// @ts-expect-error unknown version",
      "const invalid: AvatarProps = {seed:'ada', version:'missing'}",
    ].join('\n'))
  }
  node([
    resolve('node_modules/typescript/bin/tsc'),
    '--strict',
    '--noEmit',
    '--module',
    'nodenext',
    '--target',
    'es2020',
    'check.mts',
    'check.cts',
    'react.mts',
    'react.cts',
  ])
  console.log(filename, 'installed offline and passed ESM, CommonJS React and TypeScript checks.')
} finally {
  await rm(dir, { recursive: true, force: true })
}
