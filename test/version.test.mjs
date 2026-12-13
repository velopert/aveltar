import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createAvatar, createBatch, characters, palettesFor } from 'aveltar'

test('v1 preserves the original portraits, palette order, groups and variations', () => {
  // Captured from the generator before versioning. Ship new art under another version.
  const hash = createHash('sha256')
  function add(a) {
    assert.equal(a.version, 'v1')
    hash.update(JSON.stringify([a.seed, a.character, a.palette.id, a.toSvg()]))
  }
  for (let i = 0; i < 512; i++) {
    const options = { shape: i % 2 ? 'circle' : 'square' }
    const seed = 'aveltar-' + i
    const a = createAvatar(seed, { ...options, version: 'v1' })
    add(a)
  }
  for (const character of characters) {
    for (const { id: palette } of palettesFor(character)) {
      add(createAvatar('user', { character, palette, version: 'v1' }))
    }
  }
  createBatch('team', 48, { version: 'v1' }).forEach(add)
  createAvatar('fox', { version: 'v1' }).variations().forEach(add)
  assert.equal(hash.digest('hex'), '3fc12ec4c1e82a21d73f2ce2ae10a2b04e4dd5a511c9d98a22ca5db5c3db5135')
})

test('omitting version uses the latest generator shipped with this release', () => {
  const latest = 'v1'
  assert.equal(createAvatar('ada').version, latest)
  assert.ok(createBatch('team', 4).every((a) => a.version === latest))
  assert.equal(createAvatar('ada').toSvg(), createAvatar('ada', { version: latest }).toSvg())
})

test('unknown versions never silently fall back', () => {
  for (const version of ['latest', 'v0', null, 1]) {
    assert.throws(() => createAvatar('ada', { version }), RangeError)
    assert.throws(() => createBatch('team', 4, { version }), RangeError)
  }
})
