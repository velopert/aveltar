import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createAvatar } from 'aveltar'
import { Avatar } from 'aveltar/react'

test('React renders the same art as the standalone SVG and passes native props', () => {
  const props = { seed: 'kai', size: 64, character: 'tiger', palette: 36, version: 'v1' }
  const html = renderToStaticMarkup(h(Avatar, { ...props, className: 'face', 'aria-label': 'Kai' }))
  assert.ok(html.includes(createAvatar('kai', props).toSvgFragment()))
  assert.match(html, /^<svg .*width="64" height="64"/)
  assert.match(html, /role="img"/)
  assert.match(html, /aria-label="Kai"/)
  assert.match(html, /class="face"/)
  assert.doesNotMatch(html, /aria-hidden|<img|<image|seed=|palette=|version=|character=/)
})

test('duplicate circular portraits get distinct clip paths on the server', () => {
  const face = () => h(Avatar, { seed: 'same', shape: 'circle' })
  const html = renderToStaticMarkup(h('div', null, face(), face()))
  const ids = Array.from(html.matchAll(/<clipPath id="([^"]+)"/g), (match) => match[1])
  assert.equal(new Set(ids).size, 2)
  for (const id of ids) assert.ok(html.includes('clip-path="url(#' + id + ')"'))
  assert.match(html, /aria-hidden="true"/)
  assert.match(html, /width="48" height="48"/)
})

test('only generated paths enter the SVG fragment', () => {
  const seed = '"></svg><script>alert(1)</script>'
  const html = renderToStaticMarkup(h(Avatar, { seed, 'aria-label': seed }))
  assert.doesNotMatch(html, /<script>/)
  assert.throws(() => createAvatar('a', { shape: 'circle' }).toSvgFragment(seed), TypeError)
})
