import { colors, paletteIds } from './catalog.js'
import { batch, fromCode, traits, variations, type Traits } from './generate.js'
import { renderFragment, svgDocument } from './render.js'

export const characters = Object.freeze([
  'flower',
  'cat',
  'rabbit',
  'monster',
  'frog',
  'star',
  'tomato',
  'dog',
  'cloud',
  'ghost',
  'bear',
  'duck',
  'imp',
  'sprout',
  'axolotl',
  'robot',
  'pudding',
  'fish',
  'mushroom',
  'puff',
  'drop',
  'alien',
  'toast',
  'koala',
  'tiger',
  'planet',
  'penguin',
  'strawberry',
  'flame',
  'crab',
  'sheep',
  'bat',
  'cactus',
  'onigiri',
  'octopus',
  'cassette',
  'fox',
  'bee',
  'dinosaur',
  'jellyfish',
  'croissant',
  'lion',
  'lightning',
  'panda',
  'whale',
  'ice-cream',
  'tv',
  'butterfly',
] as const)
export type Character = (typeof characters)[number]
export type Shape = 'square' | 'circle'
export interface ImageOptions {
  /** Output width and height in pixels. Defaults to 1024. */
  size?: number
  /** Circle crops adapt to each silhouette. Defaults to square. */
  shape?: Shape
}
export type GeneratorVersion = 'v1'
export interface GeneratorOptions extends ImageOptions {
  /** Generator identity, independent of the npm package version. Defaults to v1. */
  version?: GeneratorVersion
}
export interface AvatarOptions extends GeneratorOptions {
  character?: Character
  /** A palette ID from palettesFor(character). */
  palette?: number
}
export interface Palette {
  readonly id: number
  readonly background: string
  readonly primary: string
  readonly secondary: string
  readonly shirt: string
  readonly accent: string
}
export interface Avatar {
  readonly version: GeneratorVersion
  readonly seed: string
  readonly character: Character
  readonly palette: Palette
  readonly size: number
  readonly shape: Shape
  /** A standalone SVG document. */
  toSvg(): string
  /** Inner SVG for a 0 0 240 240 viewBox. Use a unique clip ID when embedding circles. */
  toSvgFragment(clipId?: string): string
  /** A percent-encoded SVG for an image src. */
  toDataUri(): string
  /** Recolor or resize while preserving the expression and accessories. */
  with(options: ImageOptions & { palette?: number }): Avatar
  /** Four other expressions with the same character and palette. */
  variations(key?: string): readonly Avatar[]
}

const palettes = colors.map(([background, primary, secondary, shirt, accent], id) =>
  Object.freeze({ id, background, primary, secondary, shirt, accent }),
)
const paletteSets = characters.map((_, id) => Object.freeze(paletteIds(id).map((n) => palettes[n])))
function indexOf(character: Character) {
  const i = characters.indexOf(character)
  if (i === -1) throw new RangeError('Unknown character. Choose a name from characters.')
  return i
}
/** List the curated colors available for this character. */
export function palettesFor(character: Character): readonly Palette[] {
  return paletteSets[indexOf(character)]
}
// Preserve v1 as the default. Future catalogs and drawing rules require explicit opt-in.
function checkVersion(version: GeneratorVersion = 'v1') {
  if (version !== 'v1') throw new RangeError('Unsupported generator version')
}
function checkSeed(seed: string) {
  if (typeof seed !== 'string') throw new TypeError('Seed must be a string')
}
function make(t: Traits, seed: string, options: ImageOptions & { palette?: number }): Avatar {
  const { size = 1024, shape = 'square', palette = t.palette } = options
  if (!Number.isSafeInteger(size) || size < 1 || size > 8192)
    throw new RangeError('size must be an integer from 1 to 8192')
  if (shape !== 'circle' && shape !== 'square') throw new RangeError('shape must be square or circle')
  const character = characters[t.kind]
  if (!paletteSets[t.kind].some((p) => p.id === palette))
    throw new RangeError('Invalid palette for ' + character)
  const resolved = { ...t, palette }
  let svg: string | undefined
  const toSvgFragment = (clipId?: string) => {
    if (clipId !== undefined && (typeof clipId !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(clipId)))
      throw new TypeError('Invalid SVG clip ID')
    return renderFragment(resolved, shape === 'circle', clipId)
  }
  const toSvg = () => (svg ??= svgDocument(toSvgFragment(), size))
  return Object.freeze({
    version: 'v1' as const,
    seed,
    character,
    palette: palettes[palette],
    shape,
    size,
    toSvg,
    toSvgFragment,
    toDataUri: () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(toSvg()),
    with: (changes: ImageOptions & { palette?: number }) => make(resolved, seed, { size, shape, ...changes }),
    variations: (key = seed) => {
      checkSeed(key)
      return Object.freeze(variations(resolved, key).map((v) => make(v, v.seed.slice(2), { size, shape })))
    },
  })
}
/** Create a deterministic portrait. Seeds are opaque strings, including punctuation. */
export function createAvatar(seed: string, options: AvatarOptions = {}): Avatar {
  checkSeed(seed)
  checkVersion(options.version)
  const kind = options.character === undefined ? undefined : indexOf(options.character)
  return make(traits('2.' + seed, kind), seed, options)
}
/** Create a group with no repeated character. Up to 48 at a time. */
export function createBatch(
  seed: string,
  count = 15,
  options: GeneratorOptions & { exclude?: readonly Character[] } = {},
): readonly Avatar[] {
  checkSeed(seed)
  checkVersion(options.version)
  if (!Number.isSafeInteger(count) || count < 0 || count > characters.length)
    throw new RangeError('count must be an integer from 0 to 48')
  const excluded = [...new Set((options.exclude ?? []).map(indexOf))]
  if (count + excluded.length > characters.length)
    throw new RangeError('Not enough characters after exclusions')
  const { shape, size } = options
  return Object.freeze(batch(seed, count, excluded).map((t) => make(t, t.seed.slice(2), { size, shape })))
}
/** Restore the original Mogu prototype codes, including the optional ~palette suffix. */
export function fromMoguCode(code: string, options: ImageOptions = {}): Avatar {
  checkSeed(code)
  return make(fromCode(code), code, options)
}
