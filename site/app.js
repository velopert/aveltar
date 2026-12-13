import { createAvatar, createBatch, characters, palettesFor } from '../src/index.ts'
import { species } from '../src/catalog.ts'
const $ = (sel) => document.querySelector(sel)
const icons = {
  down: '<path d="M12 3v17m-7-7 7 7 7-7"/>',
  code: '<path d="M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18"/>',
  hash: '<path d="M5 8h16M3 16h16M10 3 7 21M17 3l-3 18"/>',
  lang: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19"/>',
  mix: '<path d="M20.5 10A8.5 8.5 0 0 0 6 6L3.5 9m0-5v5h5M3.5 14A8.5 8.5 0 0 0 18 18l2.5-3m0 5v-5h-5"/>',
  heart:
    '<path d="M20.7 5.9C18.6 3.4 14.2 3.4 12 6.8C9.8 3.4 5.4 3.4 3.3 5.9C.3 9.5 2.9 14.1 12 20.3C21.1 14.1 23.7 9.5 20.7 5.9Z"/>',
  help: '<circle cx="12" cy="12" r="9.6"/><path d="M9 9.3a3 3 0 1 1 4.4 2.6C12.4 12.4 12 13 12 14"/><circle cx="12" cy="17" r=".35"/>',
  dice: '<g transform="rotate(14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4.5"/><g fill="currentColor" stroke="none"><circle cx="8" cy="8" r="1.45"/><circle cx="8" cy="16" r="1.45"/><circle cx="12" cy="12" r="1.45"/><circle cx="16" cy="8" r="1.45"/><circle cx="16" cy="16" r="1.45"/></g></g>',
  square: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  close: '<path d="M6 6L18 18M18 6L6 18"/>',
  left: '<path d="M15 5L8 12L15 19"/>',
  right: '<path d="M9 5L16 12L9 19"/>',
  download: '<path d="M12 3V15M7 10L12 15L17 10M3 15V18Q3 21 6 21H18Q21 21 21 18V15"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4Q15 2 13 2H5Q3 2 3 4V13Q3 15 5 15"/>',
}
const icon = (n) => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">' + icons[n] + '</svg>'
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
const grid = $('#grid'),
  detail = $('#detail'),
  note = $('#note')
const gallery = '6D0 12 156 2OZ 13Q 1UT 1H0 BS 32'.split(' ').map((s) => createAvatar(s))
const groups = [
  '5PI 1SQ 276 14V 3TQ 3KA A8 11H D7 29D RR 10D SQ 8Q 3L'.split(' ').map((s) => createAvatar(s)),
]
const stored = 'aveltar.saved.v1'
let ko = false,
  shape = 'square',
  position = 0,
  shelf = false,
  saved = [],
  shown = [],
  current,
  original,
  choices = [],
  step = 0,
  timer
const say = (en, kr) => (ko ? kr : en)
const nameOf = (a) =>
  ko
    ? species[characters.indexOf(a.character)][0]
    : a.character[0].toUpperCase() + a.character.slice(1).replace('-', ' ')
const press = (btn, on) => btn.setAttribute('aria-pressed', String(on))
const profile = (a) => ({ seed: a.seed, version: a.version, character: a.character, palette: a.palette.id })
const id = (a) => JSON.stringify(profile(a))
const liked = (a) => saved.some((t) => id(t) === id(a))
const label = (el, text) => {
  el.title = text
  el.setAttribute('aria-label', text)
}
const pic = (a) => '<img alt="" draggable="false" src="' + a.toDataUri() + '">'
const local = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
try {
  ko = local('aveltar.lang') === 'ko'
  for (const item of JSON.parse(local(stored) || '[]')) {
    try {
      const { seed, version = 'v1', character, palette } = item
      saved.push(createAvatar(seed, { version, character, palette }))
    } catch {}
  }
} catch {}
function notify(text) {
  clearTimeout(timer)
  ;(detail.open ? detail : document.body).append(note)
  note.textContent = text
  note.classList.add('on')
  timer = setTimeout(() => note.classList.remove('on'), 1800)
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    ;(detail.open ? detail : document.body).append(area)
    area.select()
    const success = document.execCommand('copy')
    area.remove()
    if (!success) {
      prompt(say('Copy this text', '텍스트를 복사하세요'), text)
      return
    }
  }
  notify(say('Copied to clipboard', '클립보드에 복사했어요'))
}
for (const btn of document.querySelectorAll('.install')) btn.onclick = () => copy('npm i aveltar')
function updateHearts() {
  $('#count').textContent = saved.length
  $('#count').classList.toggle('has', !!saved.length)
  const set = (btn, a) => {
    const on = liked(a)
    press(btn, on)
    label(btn, (on ? say('Remove', '보관 해제') : say('Save', '보관하기')) + ' · ' + nameOf(a))
  }
  grid.querySelectorAll('.love').forEach((el, i) => set(el, shown[i]))
  if (current) set($('.heart'), current)
}
function like(a) {
  saved = liked(a) ? saved.filter((x) => id(x) !== id(a)) : [a, ...saved]
  try {
    localStorage.setItem(stored, JSON.stringify(saved.map(profile)))
  } catch {
    notify(say('Saved in this tab only', '현재 창에서만 보관돼요'))
  }
  if (shelf) paint()
  else updateHearts()
}
function paint(animate = false) {
  shown = (shelf ? saved : groups[position]).map((a) => a.with({ shape }))
  $('#title').textContent = shelf ? say('Saved', '보관함') : say('Playground', '플레이그라운드')
  press($('#saved'), shelf)
  $('#empty').hidden = shown.length > 0
  $('#seedForm').hidden = shelf
  if (!shown.length) $('#emptyArt').innerHTML = pic(createAvatar('10D'))
  $('.history').hidden = shelf || groups.length === 1
  $('#page').textContent = position + 1 + ' / ' + groups.length
  $('#prev').disabled = position === 0
  $('#next').disabled = position === groups.length - 1
  $('#shuffle').innerHTML = shelf
    ? icon('left') + say('Back', '돌아가기')
    : icon('dice') + say('Shuffle', '다시 뽑기')
  grid.innerHTML = shown
    .map(
      (a, i) =>
        '<article class="card" data-index="' +
        i +
        '"><button class="portrait" aria-label="' +
        nameOf(a) +
        '">' +
        pic(a) +
        '</button><button class="love">' +
        icon('heart') +
        '</button><button class="download" aria-label="PNG · ' +
        nameOf(a) +
        '" title="PNG">' +
        icon('download') +
        '</button></article>',
    )
    .join('')
  updateHearts()
  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    Array.from(grid.children).forEach((el, i) =>
      el.animate(
        [
          { opacity: 0.3, transform: 'translateY(5px) scale(.96)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 215,
          delay: (i % 5) * 21 + Math.floor(i / 5) * 30,
          fill: 'backwards',
          easing: 'ease-out',
        },
      ),
    )
}
function shuffle() {
  if (shelf) {
    shelf = false
    paint()
    return
  }
  const exclude = groups
    .slice(Math.max(0, position - 1), position + 1)
    .flat()
    .map((a) => a.character)
  const key = crypto.getRandomValues(new Uint32Array(2)).join('/')
  groups.splice(position + 1)
  groups.push(createBatch(key, 15, { exclude }))
  position++
  paint(true)
  const btn = $('#shuffle')
  btn.classList.remove('roll')
  void btn.offsetWidth
  btn.classList.add('roll')
}
$('#shuffle').onclick = shuffle
$('#back').onclick = shuffle
$('#saved').onclick = () => {
  shelf = !shelf
  paint()
  $('#playground').scrollIntoView()
}
document.querySelectorAll('a[href="#playground"]').forEach(
  (a) =>
    (a.onclick = () => {
      shelf = false
      paint()
    }),
)
$('#prev').onclick = () => {
  if (position > 0) {
    position--
    paint(true)
  }
}
$('#next').onclick = () => {
  if (position < groups.length - 1) {
    position++
    paint(true)
  }
}
$('.switch').onclick = (e) => {
  const btn = e.target.closest('button')
  if (!btn) return
  shape = btn.dataset.icon
  document.body.classList.toggle('round', shape === 'circle')
  for (const el of $('.switch').children) press(el, el === btn)
  paint()
}
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.repeat && !shelf && !detail.open && e.target === document.body) {
    const rect = grid.getBoundingClientRect()
    if (rect.top < innerHeight * 0.6 && rect.bottom > 0) {
      e.preventDefault()
      shuffle()
    }
  }
})
function mix() {
  const anchor = current.seed === original.seed ? [original] : [original, current]
  choices = anchor
    .concat(current.variations(current.seed + '/' + step++).filter((a) => a.seed !== original.seed))
    .slice(0, 5)
  $('#choices').innerHTML = choices
    .map(
      (_, i) =>
        '<button aria-label="' +
        (i === 0 ? say('Original', '원래 모습') : say('Variation ', '다른 모습 ') + i) +
        '" data-index="' +
        i +
        '"></button>',
    )
    .join('')
}
function refresh() {
  $('#name').textContent = nameOf(current)
  $('#codeTxt').textContent = current.seed
  $('.hero').innerHTML = pic(current)
  Array.from($('#choices').children).forEach((btn, i) => {
    btn.innerHTML = pic(choices[i].with({ palette: current.palette.id }))
    press(btn, choices[i].seed === current.seed)
  })
  const sample = pic(current.with({ shape: 'circle' }))
  $('.samples').innerHTML = [64, 40, 32, 24]
    .map(
      (s) =>
        '<div class="sample"><span style="width:' +
        s +
        'px;height:64px"><span style="width:' +
        s +
        'px;height:' +
        s +
        'px">' +
        sample +
        '</span></span>' +
        s +
        'px</div>',
    )
    .join('')
  const row = $('.options')
  if (row.dataset.kind !== current.character) {
    row.dataset.kind = current.character
    row.innerHTML = palettesFor(current.character)
      .map(
        (p) =>
          '<button aria-label="' +
          say('Palette ', '색 조합 ') +
          p.id +
          '" class="dot" data-p="' +
          p.id +
          '" style="background:linear-gradient(135deg,' +
          p.background +
          ' 50%,' +
          p.primary +
          ' 50%)"></button>',
      )
      .join('')
  }
  for (const el of row.children) press(el, Number(el.dataset.p) === current.palette.id)
  updateHearts()
}
function openDetail(a) {
  original = current = a.with({ shape })
  step = 0
  mix()
  refresh()
  detail.showModal()
}
$('#mix').onclick = () => {
  mix()
  refresh()
}
$('#choices').onclick = (e) => {
  const el = e.target.closest('button')
  if (!el) return
  current = choices[Number(el.dataset.index)].with({ palette: current.palette.id })
  refresh()
}
$('.options').onclick = (e) => {
  const el = e.target.closest('button')
  if (el) {
    current = current.with({ palette: Number(el.dataset.p) })
    refresh()
  }
}
$('.heart').onclick = () => like(current)
$('#seedForm').onsubmit = (e) => {
  e.preventDefault()
  openDetail(createAvatar($('#seed').value))
}
$('#copy').onclick = () => copy(current.seed)
$('#snippet').onclick = () =>
  copy(
    "import { createAvatar } from 'aveltar'\n\nconst avatar = createAvatar(" +
      JSON.stringify(current.seed) +
      ", {\n  version: '" + current.version + "',\n  character: '" +
      current.character +
      "',\n  palette: " +
      current.palette.id +
      ",\n  shape: '" +
      shape +
      "'\n})\n",
  )
$('.close').onclick = () => detail.close()
detail.onclick = (e) => {
  if (e.target === detail) {
    const b = detail.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) detail.close()
  }
}
detail.onclose = () => note.classList.remove('on')
grid.onclick = (e) => {
  const el = e.target.closest('button')
  if (!el) return
  const a = shown[Number(el.closest('.card').dataset.index)]
  if (el.matches('.love')) like(a)
  else if (el.matches('.download')) download(a, 'png')
  else openDetail(a)
}
async function download(a, format) {
  try {
    let file = new Blob([a.toSvg()], { type: 'image/svg+xml;charset=utf-8' })
    if (format === 'png') {
      const img = new Image()
      img.src = a.toDataUri()
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = a.size
      canvas.getContext('2d').drawImage(img, 0, 0)
      file = await new Promise((res) => canvas.toBlob(res, 'image/png'))
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = 'aveltar-' + a.character + '-' + a.palette.id + '.' + format
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  } catch {
    notify(say('Download failed. Please try again.', '저장하지 못했어요. 다시 시도해 주세요.'))
  }
}
$('#png').onclick = () => download(current, 'png')
$('#svg').onclick = () => download(current, 'svg')
const examples = [
  "import { createAvatar } from 'aveltar'\n\nconst avatar = createAvatar('ada', {\n  version: 'v1', shape: 'circle', size: 128\n})\n\ndocument.querySelector('img').src = avatar.toDataUri()",
  "import { Avatar } from 'aveltar/react'\n\nexport function Profile({ id, name }) {\n  return (\n    <Avatar seed={id} version=\"v1\" size={48}\n      shape=\"circle\" aria-label={name} />\n  )\n}",
  "import { createAvatar } from 'aveltar'\n\nconst avatar = createAvatar('ada')\nconst link = document.createElement('a')\nlink.href = avatar.toDataUri()\nlink.download = 'avatar.svg'\nlink.textContent = 'Download SVG'\ndocument.body.append(link)",
  `// npm install aveltar sharp
import { writeFile } from 'node:fs/promises'
import { createAvatar } from 'aveltar'
import sharp from 'sharp'

const svg = createAvatar('ada', {
  size: 512, shape: 'circle'
}).toSvg()

await writeFile('avatar.svg', svg)
await sharp(Buffer.from(svg)).png().toFile('avatar.png')`,
]
function example(i) {
  Array.from($('#tabs').children).forEach((btn, j) => press(btn, i === j))
  $('#example').textContent = examples[i]
  $('#example').innerHTML = $('#example')
    .innerHTML.replace(/'[^']*'/g, '<b>$&</b>')
    .replace(/\b(import|from|const|export|function|return|await)\b/g, '<em>$&</em>')
}
Array.from($('#tabs').children).forEach((btn, i) => (btn.onclick = () => example(i)))
$('#copyExample').onclick = () => copy($('#example').textContent)
function language() {
  document.documentElement.lang = ko ? 'ko' : 'en'
  for (const el of document.querySelectorAll('[data-ko]')) {
    el.dataset.en ??= el.textContent
    el.textContent = say(el.dataset.en, el.dataset.ko)
  }
  for (const el of document.querySelectorAll('[data-label-ko]')) {
    el.dataset.labelEn ??= el.getAttribute('aria-label')
    label(el, say(el.dataset.labelEn, el.dataset.labelKo))
  }
  $('#seed').placeholder = say('Enter a seed', '시드 입력')
  $('.options').dataset.kind = ''
  $('#mosaic').innerHTML = gallery
    .map((a, i) => '<button data-i="' + i + '" aria-label="' + nameOf(a) + '">' + pic(a) + '</button>')
    .join('')
  paint()
}
$('#mosaic').onclick = (e) => {
  const el = e.target.closest('button')
  if (el) openDetail(gallery[Number(el.dataset.i)])
}
$('#lang').onclick = () => {
  ko = !ko
  try {
    localStorage.setItem('aveltar.lang', ko ? 'ko' : 'en')
  } catch {}
  language()
}
example(0)
language()
