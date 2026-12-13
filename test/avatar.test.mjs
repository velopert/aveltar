import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { createAvatar, createBatch, characters, palettesFor, fromMoguCode } from 'aveltar'
const cjs = createRequire(import.meta.url)('aveltar')
const hash = (s) => createHash('sha256').update(s).digest('hex')
test('the two module formats agree for arbitrary strings', () => {
  const seeds = ['ada', '', '아이디 ☁️', 'user:007', 'a~2', '2.2OZ', '</svg><script>alert(1)</script>']
  for (const seed of seeds) {
    const a = createAvatar(seed)
    assert.equal(cjs.createAvatar(seed).toSvg(), a.toSvg())
    assert.equal(a.toSvg(), decodeURIComponent(a.toDataUri().split(',')[1]))
    assert.doesNotMatch(a.toSvg(), /<script|<image|onload=|foreignObject|undefined|NaN/)
  }
  assert.equal(createAvatar('ada').character, 'robot')
  assert.equal(
    hash(createAvatar('ada').toSvg()),
    'bdce03d90ef3e4deec9cbc7fa8f57cba0d322f713ac4e533f538c06a9e3d1032',
  )
})
test('restore a Mogu code and a palette override', () => {
  assert.equal(fromMoguCode('2.2OZ').toSvg(), createAvatar('2OZ').toSvg())
  assert.equal(fromMoguCode('2.2OZ~28').toSvg(), createAvatar('2OZ', { palette: 28 }).toSvg())
  assert.equal(fromMoguCode('77CT5').character, 'flower')
})
test('all 48 characters and 60 palettes render in both shapes', () => {
  assert.equal(new Set(characters).size, 48)
  const ids = new Set()
  for (const character of characters) {
    for (const p of palettesFor(character)) {
      ids.add(p.id)
      const a = createAvatar('test', { character, palette: p.id })
      assert.equal(a.character, character)
      assert.equal(a.palette.id, p.id)
      for (const shape of ['square', 'circle']) {
        const svg = a.with({ shape, size: 72 }).toSvg()
        assert.match(svg, /^<svg .*width="72" height="72"/)
        assert.match(svg, /<\/svg>$/)
        assert.match(svg, new RegExp(p.background))
        assert.doesNotMatch(svg, /undefined|Infinity|NaN|null/)
        assert.equal(svg.includes('<clipPath'), shape === 'circle')
      }
    }
  }
  assert.equal(ids.size, 60)
})
test('a batch can fill the catalog and respect exclusions', () => {
  const list = createBatch('aveltar', 48)
  assert.equal(new Set(list.map((a) => a.character)).size, 48)
  assert.equal(createBatch('aveltar').length, 15)
  const excluded = list.slice(0, 30).map((a) => a.character)
  const opts = { exclude: excluded, shape: 'circle', size: 40 }
  const next = createBatch('page2', 18, opts)
  for (const a of next) {
    assert.ok(!excluded.includes(a.character))
    assert.equal(a.toSvg(), createAvatar(a.seed, { size: 40, shape: 'circle' }).toSvg())
  }
  assert.deepEqual(
    next.map((a) => a.seed),
    createBatch('page2', 18, opts).map((a) => a.seed),
  )
  assert.deepEqual(createBatch('empty', 0), [])
})
test('variations preserve character, color and size without mutating originals', () => {
  const a = createAvatar('user', { character: 'tiger', palette: 36 }).with({ shape: 'circle', size: 64 })
  const alts = a.variations('again')
  assert.equal(new Set(alts.map((v) => v.toSvg())).size, 4)
  for (const v of alts) {
    assert.notEqual(v.toSvg(), a.toSvg())
    assert.equal(v.character, a.character)
    assert.equal(v.palette, a.palette)
    assert.equal(v.shape, a.shape)
    assert.equal(v.size, 64)
  }
  assert.equal(a.with({ palette: 0 }).palette.id, 0)
  assert.equal(a.palette.id, 36)
  assert.throws(() => {
    a.palette.id = 900
  }, TypeError)
})
test('invalid options are rejected before rendering', () => {
  for (const options of [
    { shape: 'round' },
    { character: 'toString' },
    { palette: 60 },
    { size: Infinity },
    { size: 0 },
    { size: 1.3 },
    { size: 8193 },
    { character: 'tiger', palette: 1 },
  ]) {
    assert.throws(() => createAvatar('a', options), RangeError)
  }
  assert.throws(() => createAvatar(1), TypeError)
  assert.throws(() => createBatch('x', -1), RangeError)
  assert.throws(() => createBatch('x', 49), RangeError)
  assert.throws(() => createBatch('x', 48, { exclude: ['tiger'] }), RangeError)
})
