import { colors } from './catalog.js'
import { random, type Traits } from './generate.js'
const ink = '#19191D',
  paper = '#FFFDF4',
  milk = '#FFF2D4',
  pink = '#FF7795',
  red = '#FF4939',
  gold = '#FFCE30',
  blue = '#4264FF',
  green = '#78D641'
const circleExtent: Record<number, number> = {
  1: 125,
  2: 128,
  3: 124,
  4: 132,
  5: 121,
  9: 135,
  10: 123,
  12: 128,
  13: 126,
  14: 125,
  15: 120,
  17: 123,
  21: 123,
  23: 128,
  24: 125,
  25: 123,
  29: 130,
  32: 123,
  33: 128,
  34: 120,
  35: 131,
  36: 130,
  37: 125,
  39: 126,
  40: 122,
  42: 133,
  43: 125,
  44: 132,
  45: 121,
  46: 120,
  47: 126,
}
const squareExtent: Record<number, number> = {
  2: 119,
  9: 119,
  14: 121,
  17: 119,
  23: 125,
  25: 119,
  29: 120,
  32: 120,
  44: 123,
  45: 120,
}
export function renderFragment(t: Traits, round: boolean, clipId?: string) {
  const {
    kind: k,
    palette,
    turn,
    flip,
    offset,
    lift,
    look,
    eyes,
    mouth,
    mark,
    extra,
    shirt,
    size,
    gap,
    variant: v,
  } = t
  const [bg, a, b, c, d] = colors[palette]
  const dark = [6, 10, 22, 25, 38, 43].includes(palette),
    line = dark ? paper : ink
  const g = (tr: string, s: string) => '<g transform="' + tr + '">' + s + '</g>'
  const move = (x: number, y: number, s: string, deg = 0, scale = 1) =>
    g('translate(' + x + ' ' + y + ') rotate(' + deg + ') scale(' + scale + ')', s)
  const style = (f: string, w: number, st: string) =>
    ' fill="' + f + '" stroke="' + (w ? st : 'none') + '" stroke-width="' + w + '"/>'
  const p = (path: string, f = 'none', w = 5.8, st = ink) => '<path d="' + path + '"' + style(f, w, st)
  const e = (x: number, y: number, rx: number, ry: number, f: string, w = 5.8, st = ink) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + style(f, w, st)
  const o = (x: number, y: number, r: number, f: string, w?: number, st?: string) => e(x, y, r, r, f, w, st)
  const rect = (x: number, y: number, w: number, h: number, r: number, f: string, sw = 5.8) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '"' +
    style(f, sw, ink)
  const mirror = (s: string) => g('translate(240 0) scale(-1 1)', s),
    both = (s: string) => s + mirror(s)
  const repeat = (n: number, func: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => func(i)).join('')
  const spark = (x: number, y: number, f = gold, scale = 1) =>
    move(x, y, p('M0 -17Q2 -3 15 0Q3 2 0 16Q-3 2 -15 0Q-2 -3 0 -17Z', f, 3.4), 8, scale)
  const floret = (x: number, y: number, f: string, r: number) =>
    move(x, y, repeat(5, (i) => g('rotate(' + i * 72 + ')', o(0, -10, 8, f, 0))) + o(0, 0, 6, gold, 0), -9, r)
  const petal = (n: number, rx: number, ry: number, depth: number, phase = 0, pointy = false) => {
    function pos(j: number, l: number) {
      let u = (2 * Math.PI * (j + phase)) / n
      return [120 + rx * l * Math.sin(u), 128 - ry * l * Math.cos(u)].map((x) => x.toFixed(2)).join(' ')
    }
    return (
      'M' +
      pos(-0.5, 1 - depth) +
      repeat(n, (i) =>
        pointy
          ? 'L' + pos(i, 1) + 'L' + pos(i + 0.5, 1 - depth)
          : 'C' +
            pos(i - 0.46, 1 + depth * 0.34) +
            ' ' +
            pos(i + 0.46, 1 + depth * 0.34) +
            ' ' +
            pos(i + 0.5, 1 - depth),
      ) +
      'Z'
    )
  }
  const egg = 'M34 141C34 89 68 58 119 58C173 58 206 94 206 141C206 183 171 204 120 204C70 204 34 185 34 141Z'
  let back = '',
    head = '',
    detail = '',
    front = '',
    fy = 132,
    faceSize = 1,
    eye = eyes,
    m = mouth
  const tuft = p('M93 69C74 50 83 35 104 48C103 18 132 23 128 50C156 34 163 57 141 70', a)
  const leaf = p(
    'M118 68Q113 33 83 32C66 30 59 28 54 24Q54 67 118 68ZM118 68Q119 23 174 29Q172 66 118 68Z',
    green,
  )
  const bow = (x: number, y: number, f: string) =>
    move(x, y, p('M-4 -3Q-32 -31 -31 -2T-4 5M4 -3Q32 -31 31 -2T4 5', f, 4.5) + o(0, 0, 8, f, 4.5), -18, 0.87)
  const horn = p('M50 97Q27 71 48 32Q60 64 88 66Z', milk) + p('M42 58L60 51', 'none', 4.4)
  const nose = (y: number, f: string) => move(120, y, p('M-10 -4Q0 -8 10 -4Q13 1 0 8Q-13 1 -10 -4Z', f, 2, f))
  // Eyes fixed to stalks and patches share one gaze, even on the mirrored half.
  const pairEyes = (draw: (dir: number) => string) => draw(look) + mirror(draw(-look))
  const cheek = dark
    ? '#FF97AD'
    : a === colors[5][1] || ([0, 11, 20, 29, 21, 14, 4].includes(palette) && k !== 2)
      ? '#FF605B'
      : '#FF8696'

  switch (k) {
    case 0:
      head = p(petal(8 + v, 103, 101, 0.26), a) + o(120, 128, 64, v === 2 ? milk : b)
      fy = 124
      faceSize = 0.89
      break
    case 1:
      head = p(
        'M39 113Q31 72 43 35Q49 26 99 65Q120 60 144 65Q193 26 199 39Q206 76 200 113C224 174 183 202 121 202C51 202 16 169 39 113Z',
        a,
      )
      detail = both(p('M52 85L54 57L77 75Z', v === 2 ? b : pink, 0))
      if (v === 1)
        detail +=
          both(p('M95 67L99 83Q104 90 107 82L104 66Z', b, 0)) +
          p('M115 65L116 86Q120 93 124 86L125 65Z', b, 0)
      front = both(p('M52 143L19 136M52 155L20 162', 'none', 4.7))
      if (extra % 3 === 0) front += bow(66, 83, red)
      if (extra % 3 === 1) front += p('M202 78C219 80 212 100 199 94', 'none', 6, gold)
      if (dark && eye === 1) eye = 0
      if (dark) front += both(p('M52 143L37 140M52 155L37 158', 'none', 4.3, paper))
      m = v === 3 ? 6 : 2
      break
    case 2:
      head = p(
        'M56 100C33 12 71 -18 103 78Q119 75 136 78' +
          (v % 2 ? 'C147 9 210 8 211 69C212 94 181 90 177 65L180 98' : 'C151 -14 207 4 183 101') +
          'C234 163 192 207 121 207C47 207 6 162 56 100Z',
        a,
      )
      detail = p('M77 79Q65 22 90 77Z', b, 6, b) + (v % 2 ? '' : p('M151 78Q172 20 166 81Z', b, 6, b))
      fy = 142
      m = [2, 0, 1, 8][v]
      if (extra < 3) front = bow(73, 84, red)
      break
    case 3:
      back = both(horn)
      head = p(
        'M35 121L21 115Q26 98 48 87L38 81Q54 67 80 65L72 55Q88 51 105 54L104 40Q125 42 137 57L147 45Q161 53 168 67L182 60L184 77Q208 89 217 111L205 114Q222 126 222 149L210 147Q213 170 191 189L185 180Q175 200 139 205L138 195L115 209L101 199Q82 205 60 187L54 195Q30 178 32 152L20 155Q20 132 35 121Z',
        a,
      )
      m = [6, 7, 4, 0][v]
      fy = 126
      if (extra <= 1) eye = 9
      break
    case 4:
      head = p(
        'M45 101C29 44 94 25 111 73Q121 71 132 73C154 24 212 50 197 102C240 163 189 203 121 203C51 203 0 162 45 101Z',
        a,
      )
      if (eye === 3) detail = both(p('M63 89Q78 69 92 89', 'none', 7))
      else
        detail = pairEyes((dir) => {
          const x = 78 + dir * 4
          if (eye === 13)
            return (
              p('M56 83H100C100 115 56 115 56 83Z', paper, 5) +
              p('M' + (x - 9) + ' 84h18q0 19 -9 19t-9 -19', ink, 0) +
              p('M56 83H100', 'none', 5)
            )
          return (
            o(78, 86, 22, paper, 5) + e(x, 87, 10, 13, ink, 0) + (eye === 12 ? spark(x, 86, paper, 0.55) : '')
          )
        })
      detail += both(o(112, 122, 3.2, 3 === v ? b : ink, 0)) + p('M62 148Q120 185 178 148', 'none', 6)
      if (v === 2) detail += p('M74 155C94 188 148 188 166 155Q120 177 74 155Z', ink, 4)
      if (extra % 2) detail += both(e(63, 130, 14, 8, pink, 0))
      if (extra === 1) detail += floret(45, 65, paper, 1)
      eye = -1
      m = -1
      break
    case 5:
      head = p(
        'M89 70C110 7 135 7 153 70C157 81 215 64 220 94C224 114 181 134 183 145C211 218 179 228 128 193Q120 187 110 194C43 232 42 201 57 149Q60 140 44 129C-14 85 35 78 75 79Q86 80 89 70Z',
        a,
      )
      fy = 125
      faceSize = 0.88
      detail = spark(68, 104, paper, 0.68) + spark(168, 155, gold, 0.65)
      break
    case 6:
      head = p('M119 69C16 27 -18 198 105 204Q119 202 136 205C255 194 226 30 119 69Z', a)
      detail =
        p(
          'M117 54Q113 38 124 22L137 26Q124 41 128 55Q154 40 179 52L149 68Q169 76 176 90L129 80Q120 94 92 94L100 78L59 82Q69 63 95 60L77 43Q106 42 117 54Z',
          '#51AF43',
          5,
        ) + move(58, 106, e(0, 0, 6, 13, paper, 0), 35)
      fy = 141
      break
    case 7:
      head = p(egg, a)
      front = p('M77 65C51 33 12 92 16 143C19 180 54 170 62 126Q65 99 77 65Z', dark ? b : ink)
      front += mirror(front)
      if (v !== 0 && !dark) detail = e(94, 120, 27, 31, b, 0)
      detail += nose(149, line)
      m = 2
      fy = 122
      faceSize = 0.89
      if (extra <= 2) front += p('M83 68Q67 41 116 37L121 26L131 29L129 39Q161 42 157 67Q124 57 83 68Z', c, 5)
      break
    case 8:
      head = p(
        'M51 99C34 65 75 43 97 62C123 13 177 47 169 78C199 63 222 100 206 118C243 144 208 185 183 177C179 207 144 213 122 195C98 222 60 200 62 182C12 190 5 111 51 99Z',
        a,
      )
      fy = 128
      front = extra % 2 ? spark(38, 82, gold, 0.96) + spark(189, 51, gold, 0.7) : ''
      break
    case 9:
      head = p(
        'M32 160C23 15 206 15 205 143Q205 165 222 181C216 209 188 211 172 191Q151 223 123 198Q98 226 72 194C37 223 12 194 22 188Q30 177 32 160Z',
        a,
      )
      fy = 125
      if (extra < 3) front = both(spark(38, 80, gold, 0.8))
      m = v % 2 ? 9 : 5
      break
    case 10:
      back = both(o(57, 78, 35, a) + o(57, 78, 18, b, 0))
      head = p(egg, a)
      detail = e(120, 156, 35, 28, dark ? milk : b, 0) + nose(146, ink)
      m = 2
      fy = 122
      if (extra < 3) detail += floret(62, 70, paper, 1)
      break
    case 11:
      back = tuft
      head = p(egg, a)
      detail =
        p('M97 142Q120 123 143 142C179 147 156 183 120 178C77 183 67 148 97 142Z', '#FF882D', 5) +
        p('M84 154Q120 163 156 154', 'none', 4.5)
      fy = 115
      m = -1
      break
    case 12:
      back = both(p('M53 104Q12 89 40 35Q49 61 88 63Z', v % 2 ? ink : milk))
      head = p(egg, a)
      m = 6
      detail = both(p('M79 94l17 6', 'none', 6, line))
      fy = 135
      break
    case 13:
      back = leaf
      head = p(
        'M33 152C33 117 72 106 80 80C91 43 145 42 159 80C169 111 207 115 207 152C207 219 33 228 33 152Z',
        a,
      )
      fy = 143
      break
    case 14:
      back = both(
        p('M57 103C19 25 0 80 35 112C2 111 6 154 36 144C9 192 46 191 67 152Z', v === 0 ? c : red, 5),
      )
      head = p('M35 144C35 51 205 51 205 144C205 217 35 217 35 144Z', a)
      fy = 132
      if (extra < 4) detail += floret(66, 99, paper, 0.8)
      m = v === 0 ? 2 : 0
      break
    case 15:
      back = both(rect(20, 105, 34, 58, 15, c)) + p('M120 40V73') + o(120, 38, 14, c)
      head = rect(38, 66, 164, 134, 38, a) + rect(51, 87, 138, 95, 28, dark ? milk : b, 5)
      fy = 129
      faceSize = 0.89
      if (extra % 2) detail = both(o(66, 105, 3.5, ink, 0))
      break
    case 16:
      head = p('M62 81C67 53 174 53 179 81L204 169C213 215 27 215 36 169Z', a)
      detail =
        p(
          'M55 107L62 81C67 53 174 53 179 81L186 106Q180 121 159 104Q142 95 125 109Q104 125 86 106Q76 98 55 107Z',
          '#85412F',
          5,
        ) +
        p('M119 52Q126 28 146 24', 'none', 5) +
        o(118, 48, 18, red, 5) +
        o(112, 43, 4, paper, 0)
      fy = 145
      faceSize = 0.81
      break
    case 17:
      back =
        p('M77 78Q92 17 112 42Q144 23 143 49Q174 38 163 81Z', b) +
        both(p('M52 121C6 95 0 126 20 137C0 155 30 171 56 143Z', b, 5))
      head = p(egg, a)
      detail = both(p('M72 72L84 66L94 88Q92 96 85 93ZM97 63L109 61L113 83Q110 90 104 86Z', b, 0))
      fy = 127
      m = 9
      break
    case 18:
      head =
        rect(54, 85, 132, 118, 56, milk) +
        p('M23 104C36 54 73 30 119 30C168 30 205 59 217 104C223 138 174 111 120 111C67 111 15 136 23 104Z', a)
      detail = both(move(58, 89, e(0, 0, 12, 17, paper, 0), 28)) + e(126, 71, 22, 21, paper, 0)
      fy = 148
      faceSize = 0.78
      break
    case 19:
      head = p(petal(16 + v, 102, 95, 0.19, 0, true), a)
      fy = 126
      if (eye === 3) eye = 0
      break
    case 20:
      head = p(
        'M32 141Q32 99 83 70Q118 50 128 21Q135 10 148 27Q162 46 163 75Q213 97 208 145C202 222 31 226 32 141Z',
        a,
      )
      detail = move(67, 106, e(0, 0, 7, 16, paper, 0), 44) + o(53, 129, 4, paper, 0)
      fy = 139
      break
    case 21:
      back = both(p('M89 87Q91 53 68 41', 'none', 7) + o(64, 40, 14, b))
      head = p('M29 127C29 40 211 40 211 127C211 170 153 208 120 208C87 208 29 170 29 127Z', a)
      fy = 127
      if (v === 0) eye = 9
      if (v === 1) eye = 10
      break
    case 22:
      head =
        p('M49 113C-25 32 265 32 191 113V177Q191 203 166 203H74Q49 203 49 177Z', a) +
        p('M64 108C8 55 232 55 176 108V175Q176 187 164 187H76Q64 187 64 175Z', milk, 0)
      fy = 136
      faceSize = 0.87
      if (extra % 2) detail += move(122, 88, rect(-18, -10, 36, 20, 5, gold, 3.5), -13)
      break
    case 23:
      back = both(o(52, 94, 43, a) + o(52, 94, 26, b, 0))
      head = p(egg, a)
      detail = e(120, 140, 13.5, 20, ink, 4, dark ? b : ink)
      m = 0
      fy = 129
      break
    case 24: // tiger
      back = both(o(59, 71, 34, a) + o(59, 71, 19, milk, 4.5))
      head = p(
        'M38 113C51 32 189 32 202 113L215 124L201 132L214 145L200 151C188 224 50 220 40 151L26 145L39 132L25 124Z',
        a,
      )
      // Root the three stripes inside the curved 5.8-unit head stroke.
      detail = p('M105 53Q120 126 135 53Q120 51 105 53Z', ink, 0)
      detail += both(p('M77 62Q103 116 95 55Q85 58 77 62Z', ink, 0))
      detail += both(p('M32 128L66 134L34 137L39 132ZM31 143L69 145L41 154L40 151L26 145Z', ink, 0))
      detail += both(e(103, 158, 28, 23, milk, 0)) + nose(146, ink)
      m = 2
      fy = 122
      faceSize = 0.91
      if (extra === 2) front += floret(51, 74, pink, 1.12)
      break
    case 25: // planet
      back = p('M10 129A110 35 0 0 1 230 129L214 129A94 20 0 0 0 26 129Z', v % 2 ? gold : b, 5)
      head = o(120, 124, 83, a)
      detail =
        move(76, 72, e(0, 0, 6, 13, paper, 0), 47) +
        o(58, 93, 4, paper, 0) +
        o(148, 67, 10, b, 0) +
        o(169, 77, 5, b, 0)
      front =
        p('M10 125H26V129A94 22 0 0 0 214 129V125H230V129A110 37 0 0 1 10 129Z', v % 2 ? gold : b, 0) +
        p('M10 129A110 37 0 0 0 230 129M26 129A94 22 0 0 0 214 129', 'none', 5)
      front += spark(44, 63, paper, 0.9) + spark(187, 43, gold, 0.85)
      fy = 102
      faceSize = 0.83
      break
    case 26: // penguin
      head = p('M38 161C37 89 66 45 120 45C174 45 203 89 202 161C201 227 39 227 38 161Z', a)
      detail = p('M120 100C96 64 53 97 56 151C58 211 182 211 184 151C187 97 144 64 120 100Z', paper, 0)
      detail += p('M103 151Q116 132 137 151L120 165Z', gold, 4.5)
      fy = 121
      faceSize = 0.83
      m = -1
      if (v % 2)
        front +=
          p('M54 90Q59 42 112 36C154 32 177 64 181 78Q113 58 54 90Z', c, 5) +
          o(109, 32, 15, d, 5) +
          p('M55 81Q117 53 181 71L186 87Q120 70 49 101Z', d, 5)
      else back += p('M117 56Q89 36 101 28Q112 23 121 43Q137 21 144 32Q151 43 128 57', a, 5)
      break
    case 27: // strawberry
      head = p('M31 110C35 43 200 32 209 110C215 148 165 208 120 208C76 208 26 150 31 110Z', a)
      detail = p(
        'M116 52L110 26L125 24L126 52Q147 28 181 36L151 58Q183 53 194 82Q150 83 133 72Q133 89 119 96Q104 86 104 70Q74 88 46 79Q56 58 88 57L63 35Q88 28 116 52Z',
        '#58B941',
        5,
      )
      detail += both(
        repeat(4, (i) => {
          let [x, y] = [
            [57, 108],
            [51, 133],
            [74, 165],
            [95, 185],
          ][i]
          return move(x, y, e(0, 0, 3.6, 6, milk, 0), -20)
        }),
      )
      fy = 131
      faceSize = 0.88
      break
    case 28: // flame
      head = p(
        'M54 84Q65 100 71 101C62 58 125 67 108 20Q162 42 155 92Q176 86 179 58C255 168 171 206 120 206C22 206 13 124 54 84Z',
        a,
      )
      detail = p(
        'M65 153C57 131 81 101 102 94L100 109Q132 102 131 73C143 107 177 109 176 151C169 207 77 206 65 153Z',
        b,
        0,
      )
      fy = 139
      faceSize = 0.83
      front = move(48, 61, p('M0 11Q-17 4 0 -14Q17 5 0 11Z', a, 4), 25)
      if (extra % 2) front += spark(195, 56, gold, 0.7)
      break
    case 29: // crab
      back = both(
        p('M67 165Q30 156 37 92', 'none', 17) +
          p('M67 165Q30 156 37 92', 'none', 7, a) +
          p('M26 103Q8 84 28 46L40 76L53 49C73 90 52 113 26 103Z', a, 5),
      )
      back += pairEyes(
        (dir) =>
          p('M98 107L91 75', 'none', 15) +
          p('M98 107L91 75', 'none', 6, a) +
          o(90, 65, 19, paper, 5) +
          (eye === 3 || eye === 13
            ? p('M80 67Q90 53 100 67', 'none', 5)
            : e(90 + dir * 4, 65, 9, 12, ink, 0) + (eye === 12 ? o(88 + dir * 4, 60, 4, paper, 0) : '')),
      )
      head = p('M44 138C44 75 196 75 196 138C196 228 44 228 44 138Z', a)
      detail = both(e(74, 139, 11, 7, pink, 0)) + both(o(65, 124, 3, b, 0))
      eye = -1
      fy = 117
      faceSize = 1.12
      m = [0, 1, 2, 4][v]
      break
    case 30: // sheep
      back = both(move(43, 124, e(0, 0, 32, 18, b), -23))
      head = p(petal(11 + v, 93, 83, 0.16), a)
      detail = e(120, 139, 60, 56, v === 2 ? '#473440' : b, 5)
      detail += p(
        'M64 102C37 91 57 55 79 62C83 34 115 37 123 52C138 28 171 49 167 64C201 69 196 105 172 101Q159 119 135 101Q116 117 101 101Q80 117 64 102Z',
        a,
        5,
      )
      if (extra % 2) front += floret(75, 71, c, 1.15)
      fy = 140
      faceSize = 0.8
      break
    case 31: // bat
      back = both(p('M100 139Q48 53 18 108Q39 114 17 147Q48 135 40 168Q62 156 84 187Z', b, 5))
      head = p('M57 112Q37 69 58 34L98 75Q120 69 142 75L182 34Q203 69 183 112C228 232 12 232 57 112Z', a)
      detail = both(p('M62 59L83 85L66 97Z', b, 0))
      m = 6
      fy = 129
      if (extra % 2) front = both(p('M58 96Q39 101 49 80', 'none', 6, gold))
      break
    case 32: // cactus
      back = both(
        p('M60 169Q15 169 14 123V100C14 80 42 80 42 100V116Q42 130 65 125Z', a, 5) +
          p('M25 87L19 76M32 87L36 75M15 119L8 114', 'none', 4),
      )
      head = rect(55, 48, 130, 157, 61, a)
      detail =
        p('M83 73Q61 93 68 161M153 67Q179 91 172 161', 'none', 7, b) +
        p('M116 50L110 35M124 48L130 30M162 60L174 44', 'none', 4)
      front =
        floret(81, 61, extra % 2 ? red : paper, 1.4) +
        p('M54 178Q116 190 186 178L174 215Q120 224 66 215Z', v % 2 ? '#FF8956' : c, 5)
      fy = 124
      faceSize = 0.85
      break
    case 33: // rice ball
      head = p('M88 55C106 30 135 30 152 55L213 150C232 179 213 204 181 204H59C27 204 8 179 27 150Z', a)
      detail = rect(87, 166, 66, 40, 6, '#263833', 4) + p('M101 173V194M114 170V183', 'none', 4, '#43524D')
      detail += repeat(5, (i) => move(91 + i * 14, 83 - (i % 2) * 11, e(0, 0, 2.5, 5, ink, 0), 20 * i - 50))
      fy = 119
      faceSize = 0.81
      m = [2, 0, 1, 3][v]
      break
    case 34: // octopus
      head = p(
        'M50 147C-20 8 260 8 190 147C242 144 211 209 172 183C165 218 124 214 120 188C111 217 73 214 69 184C28 210 2 147 50 147Z',
        a,
      )
      detail = both(o(65, 97, 7, b, 0) + o(80, 82, 5, b, 0))
      fy = 120
      detail += e(120, 150, 17, 14, b, 4.5) + o(120, 150, 7, ink, 0)
      m = -1
      if (extra < 3) front = bow(135, 55, gold)
      break
    case 35: // cassette
      head = rect(19, 65, 202, 131, 19, a) + rect(32, 78, 176, 84, 12, v === 1 ? milk : b, 4.5)
      detail = both(o(35, 181, 4, ink, 0)) + p('M61 196L69 175H171L179 196Z', c, 4.5)
      detail += both(o(81, 184, 4, d, 0)) + p('M42 94H198', 'none', 5, c)
      detail += both(
        o(73, 126, 22, paper, 5) +
          o(73, 126, 13, ink, 0) +
          repeat(6, (i) => move(73, 126, o(0, 10, 2.6, paper, 0), i * 60)),
      )
      eye = -1
      fy = 106
      m = [0, 1, 2, 4][v]
      front = move(
        66,
        42,
        p('M0 0V-22L24 -28V-6', 'none', 6) + e(-6, 0, 9, 6, ink, 0) + e(18, -6, 9, 6, ink, 0),
        -6,
        0.86,
      )
      if (extra % 2) front += spark(180, 43, gold, 0.9)
      break
    case 36: // fox
      head = p(
        'M44 102Q24 64 42 31Q72 35 95 72Q120 66 145 72Q168 35 198 31Q216 64 196 102L219 134L205 133L215 151Q165 209 120 209Q75 209 25 151L35 133L21 134Z',
        a,
      )
      detail = both(p('M48 48L79 84L54 97Z', ink, 0))
      detail +=
        p('M29 150Q75 129 120 155Q165 129 211 150Q164 205 120 205Q76 205 29 150Z', milk, 0) + nose(153, ink)
      if (extra === 2) front = floret(179, 88, red, 1.2)
      m = 2
      fy = 125
      faceSize = 0.95
      break
    case 37: // bee
      back = both(e(40, 146, 27, 40, paper, 5) + p('M97 80Q97 56 79 33') + o(77, 32, 10, ink, 3))
      head = p(egg, a)
      detail = both(p('M43 101L60 127L60 157L46 177C30 158 31 125 43 101Z', ink, 0))
      detail += both(p('M65 74Q74 68 82 65L92 93L76 101Z', ink, 0))
      detail += p('M109 58.5Q120 57.5 131 58.5L126 89H114Z', ink, 0)
      if (v === 2) front = floret(68, 80, pink, 1.25)
      fy = 133
      faceSize = 0.87
      break
    case 38: // dinosaur
      back = p('M66 99Q47 37 92 59Q102 3 131 52Q164 8 172 74Q224 56 191 121Z', v === 1 ? gold : c)
      head = p('M48 127C40 32 200 32 192 127C238 187 167 207 121 207C70 207 2 187 48 127Z', a)
      detail =
        e(120, 161, 64, 36, b, 4.8) +
        both(o(108, 144, 3.5, ink, 0)) +
        both(o(67, 112, 5, b, 0) + o(72, 95, 3, b, 0))
      fy = 105
      m = v % 2 ? 6 : 0
      faceSize = 0.88
      break
    case 39: // jellyfish
      back = repeat(5, (i) => {
        const x = 52 + 34 * i,
          y = i % 2 ? 213 : 201
        return move(
          x,
          0,
          p('M0 139Q-11 163 2 175T0 ' + y, 'none', 22) +
            p('M0 139Q-11 163 2 175T0 ' + y, 'none', 11, i % 2 ? b : a),
        )
      })
      head = p(
        'M25 132C25 4 215 4 215 132C217 161 192 177 169 158Q146 182 120 160Q94 182 71 158C48 178 22 161 25 132Z',
        a,
      )
      detail = move(66, 80, e(0, 0, 7, 14, paper, 0), 42) + o(51, 100, 4, paper, 0)
      fy = 106
      faceSize = 0.88
      front = o(194, 47, 9, paper, 4) + o(174, 26, 5, paper, 3)
      break
    case 40: // croissant
      head = p(
        'M35 191C0 146 25 72 67 77Q84 39 120 42Q158 39 173 77C220 70 236 148 205 191Q191 204 166 175Q147 197 120 192Q93 197 74 175Q48 204 35 191Z',
        a,
      )
      detail = both(p('M67 77Q43 103 74 175M20 142Q35 123 57 130', 'none', 5))
      detail += both(p('M84 56Q95 75 99 98Q84 87 75 69Z', b, 0)) + p('M111 46Q120 44 129 46L120 86Z', b, 0)
      fy = 128
      faceSize = 0.88
      break
    case 41: // lion
      head =
        p(petal(9 + v, 105, 99, 0.15), a) +
        both(o(70, 86, 22, b, 5) + o(70, 86, 10, a, 0)) +
        e(120, 135, 66, 64, b, 5)
      detail = both(e(108, 153, 21, 18, milk, 0)) + nose(144, ink)
      m = 2
      fy = 122
      faceSize = 0.79
      if (extra <= 2)
        front += p('M94 61L87 28L110 40L120 19L134 40L156 29L148 61Z', gold, 5) + o(120, 47, 5, red, 0)
      break
    case 42: // lightning
      head = p(
        'M110 30Q114 23 128 23H188Q203 24 194 37L155 86H208Q221 87 211 102L86 218Q72 228 78 210L96 164H36Q20 162 33 145Z',
        a,
      )
      detail = spark(128, 57, paper, 0.8)
      front = spark(60, 74, gold, 1.05) + spark(178, 181, paper, 0.76)
      fy = 115
      faceSize = 0.78
      m = [0, 2, 1, 3][v]
      break
    case 43: // panda
      back = both(o(60, 73, 38, ink, 4))
      head = p(egg, a)
      detail = pairEyes(
        (dir) =>
          move(87, 125, e(0, 0, 23, 30, ink, 0), 27) +
          (eye === 3 || eye === 13
            ? p('M79 125Q90 111 101 125', 'none', 5, paper)
            : e(90, 122, 11, 14, paper, 0) + e(90 + dir * 3, 122, 6, 9, ink, 0)),
      )
      detail += nose(145, ink) + both(e(64, 154, 12, 6, pink, 0))
      fy = 135
      eye = -1
      m = v % 2 ? 2 : 0
      if (extra < 3) front += floret(63, 70, red, 1.2)
      else if (extra < 5) front += move(122, 66, move(-120, -63, leaf), 0, 0.57)
      break
    case 44: // whale
      back = both(p('M116 79Q111 42 86 49C52 62 56 17 87 30Q112 35 122 71Z', b, 5))
      back += both(p('M56 164Q6 130 12 175Q24 189 55 180Z', a, 5))
      head = p('M32 149C32 91 67 62 120 62C173 62 208 91 208 149C208 224 32 224 32 149Z', a)
      detail =
        p('M38 166Q120 154 202 166C181 214 59 214 38 166Z', milk, 0) +
        both(p('M102 168V190M80 170L83 186', 'none', 4, '#E9BE8F'))
      fy = 116
      faceSize = 0.89
      m = [0, 1, 2, 3][v]
      break
    case 45: // soft serve
      back =
        p('M63 163H177L132 223Q120 237 108 223Z', '#FFB759') +
        p('M99 199L138 180M110 215L148 196M93 180L139 210', 'none', 4, '#CB762D')
      head = p(
        'M56 111Q37 81 82 68C81 46 132 65 122 20Q185 32 159 72Q198 76 183 111C228 133 212 193 173 179Q161 206 137 182Q110 194 91 178C81 211 55 194 56 177C12 175 17 123 56 111Z',
        a,
      )
      detail = p('M82 68Q118 63 137 70M56 111Q82 96 118 99M183 111Q171 103 160 103', 'none', 5)
      detail += repeat(5, (i) =>
        move(
          79 + i * 21,
          85 - (i % 2) * 5,
          p('M-4 0H4', 'none', 5, [red, blue, gold, red, green][i]),
          i % 2 ? 45 : -55,
        ),
      )
      fy = 135
      faceSize = 0.81
      m = [0, 1, 2, 4][v]
      break
    case 46: // TV
      back = both(p('M120 80L81 34', 'none', 7) + o(81, 34, 8, c, 4))
      head = rect(26, 70, 188, 124, 27, a) + rect(39, 85, 127, 94, 24, v === 2 ? milk : b, 5)
      detail = o(189, 109, 11, c, 4) + p('M184 114L193 104M181 139H197M181 150H197M181 161H197', 'none', 4)
      fy = 124
      faceSize = 0.78
      break
    case 47: // butterfly
      back = both(
        p('M96 98C60 -7 -15 57 32 132C-1 194 61 221 101 160Z', a, 5) +
          move(50, 91, e(0, 0, 17, 30, b, 0), -25) +
          o(51, 159, 17, milk, 0) +
          o(51, 159, 9, c, 0),
      )
      back += both(p('M106 99Q117 50 91 31', 'none', 5) + o(90, 31, 8, ink, 4))
      head = e(120, 135, 59, 62, v % 2 ? milk : b, 5)
      fy = 128
      faceSize = 0.81
      break
  }
  if ([0, 2, 5, 8, 13, 15, 16, 18, 22].includes(k) && m === 6) m = 1
  if (k === 23 && eye === 8) eye = 2
  if (k === 10 && eye === 8) eye = 0
  if (String(t.seed).startsWith('2.')) {
    const r = random(t.seed + '-props'),
      style = r(8)
    const cap = (x: number, y: number, f: string) =>
      move(
        x,
        y,
        p('M-46 9Q-38 -41 7 -35Q39 -33 44 9Z', f, 5.4) +
          p('M-46 9Q-1 -6 37 5Q90 4 74 20Q48 27 25 14Q-17 8 -46 9Z', f, 5) +
          o(0, -35, 5, d, 4) +
          p('M-2 -23V-11M-9 -17H5', 'none', 5, d),
        -10,
      )
    const crown = (x: number, y: number) =>
      move(x, y, p('M-24 16L-33 -16L-11 -3L0 -25L12 -3L32 -17L25 16Z', gold, 4.8) + o(0, 4, 5, red, 0), -7)
    const pin = (x: number, y: number) =>
      move(x, y, rect(-19, -7.5, 38, 15, 7, '#FFBF94', 3.5) + p('M-4 0H4M0 -4V4', 'none', 3.5, red), -25)
    const sprout = (x: number, y: number) => move(x, y, move(-120, -65, leaf), -9, 0.71)
    const headwear = [
      cap(109, 60, c),
      crown(115, 52),
      sprout(120, 58),
      pin(82, 77),
      bow(76, 72, c),
      floret(78, 74, pink, 1.3),
      null,
      null,
    ]
    if (
      [10, 19, 9, 12, 23, 34, 43, 8, 7, 31].includes(k) &&
      (k === 7 || !front) &&
      !(k === 10 && extra < 3) &&
      style < 6
    ) {
      if (k === 12 || k === 31) front += [crown(116, 66), sprout(120, 76), pin(119, 82)][style % 3]
      else if (k === 7 && extra > 2) front += headwear[style]
      else if (k !== 7) front += headwear[style]
    }
    if (k === 1 && extra % 3 === 2 && style < 4)
      front += [cap(118, 69, c), crown(121, 61), sprout(120, 69), pin(138, 83)][style]
    if (k === 2 && extra >= 3 && style < 4)
      front += [bow(71, 82, c), floret(158, 79, red, 1.15), pin(165, 87), crown(119, 70)][style]
    if (k === 3 && style < 3) front += [sprout(115, 53), pin(69, 83), crown(118, 49)][style]
    if (k === 4 && extra !== 1 && style <= 2)
      front += [crown(121, 55), sprout(121, 72), bow(51, 47, c)][style]
    if (k === 5 && style < 3) front += [bow(111, 65, c), floret(129, 67, paper, 1.1), crown(122, 41)][style]
    if (k === 6 && style % 2) detail += both(o(67, 155, 4, b, 0) + o(75, 169, 3, b, 0) + o(56, 163, 3, b, 0))
    if (k === 8 && style === 7)
      back +=
        p('M95 98C84 25 173 3 196 88', 'none', 32) +
        p('M95 98C84 25 173 3 196 88', 'none', 22, red) +
        p('M95 98C84 25 173 3 196 88', 'none', 12, gold)
    if (k === 11 && style < 3) front += [cap(111, 59, c), bow(145, 61, c), floret(81, 70, pink, 1.1)][style]
    if (k === 13 && style % 2) front += floret(157, 45, paper, 1.1)
    if (k === 14 && extra >= 4 && style < 4)
      front += [sprout(122, 86), crown(120, 70), cap(115, 79, c), bow(155, 80, c)][style]
    if (k === 15 && style % 2)
      back = both(o(37, 128, 26, c) + o(37, 128, 11, d, 4) + p('M87 87L67 44') + o(67, 44, 11, c))
    if (k === 16 && style % 2) detail += o(154, 61, 14, red, 4) + o(150, 56, 3, paper, 0)
    if (k === 17 && style < 4) front += o(45, 52, 9, paper, 4) + o(70, 32, 6, paper, 3.5)
    if (k === 18 && style === 1) front += floret(77, 67, gold, 1.1)
    if (k === 20 && style < 3) front += [bow(127, 63, c), crown(128, 47), floret(136, 68, paper, 1.15)][style]
    if (k === 21 && style % 3 === 0) front += spark(120, 76, gold, 0.54)
    if (k === 22 && !(extra % 2))
      front +=
        style % 2
          ? floret(106, 88, pink, 1)
          : move(115, 90, p('M-14 -6Q0 -15 14 -6Q22 9 0 12Q-21 8 -14 -6Z', red, 3), 0)

    if (k === 24 && extra !== 2 && style < 2) front += style ? floret(175, 57, c, 1.3) : bow(162, 64, red)
    if (k === 25 && style % 3 === 1) front += o(24, 89, 10, c, 4) + o(21, 86, 2.6, paper, 0)
    if (k === 27 && style % 2) front += floret(164, 74, paper, 1.05)
    if (k === 28 && style === 2) front += pin(107, 96)
    if (k === 29 && style % 2) front += style === 3 ? bow(120, 106, c) : floret(169, 112, paper, 0.97)
    if (k === 30 && extra % 2 === 0 && style < 3)
      front += [bow(120, 59, c), sprout(113, 55), crown(120, 50)][style]
    if (k === 35 && v % 2) detail += both(o(73, 126, 13, ink, 0) + spark(73, 126, paper, 0.73))
    if (k === 33 && style < 4)
      front += [sprout(120, 44), bow(132, 63, red), floret(139, 67, c, 0.9), crown(122, 53)][style]
    if (k === 36 && extra !== 2 && style < 3) front += [cap(121, 70, c), pin(118, 81), bow(78, 80, c)][style]
    if (k === 38 && mark !== 5) detail += both(e(84, 156, 8, 4.5, pink, 0))
    if (k === 39 && style < 4)
      front += [floret(166, 66, paper, 1.04), bow(108, 53, c), crown(125, 49), sprout(124, 53)][style]
    if (k === 40 && style % 2) front += move(126, 69, rect(-21, -11, 42, 22, 6, gold, 4), -14)
    if (k === 41 && extra >= 3 && style === 1) front += bow(82, 69, red)
    if (k === 44 && style < 3) front += [pin(90, 79), bow(166, 72, c), floret(69, 86, paper, 1.03)][style]
    if (k === 45 && style % 2) front += o(117, 38, 15, red, 4) + o(112, 34, 4, paper, 0)
    if (k === 47 && style % 2) front += bow(130, 76, red)
    if ([25, 32, 33, 39, 42, 46].includes(k) && eye === 8) eye = 2
    if (eye === 14 && [23, 7, 10, 11, 24, 26, 30, 37, 38, 41].includes(k)) eye = 2
  }

  // The muzzle, belly or screen may be much lighter than the outer silhouette.
  const paleFace = [0, 10, 15, 18, 22, 26, 28, 35, 36, 38, 41, 43, 46, 47].includes(k)
  const reversed = !paleFace && (k === 30 ? v === 2 : dark || [7, 16, 17, 34].includes(palette))
  const mouthInk = reversed ? paper : ink
  const tall = [0, 8].includes(eye)
  if (tall && ![7, 10, 11, 18, 23, 24, 25, 26, 34, 36, 38, 41, 44, 45].includes(k)) fy -= 2
  if (k === 11) {
    fy = 110
    faceSize = 0.88
  }
  if (k === 34) {
    fy = 114
    faceSize = 0.93
  }
  if (k === 38) {
    fy = 99
    faceSize = 0.83
  }
  if (k === 26) {
    fy = 117
    faceSize = 0.79
  }
  if (k === 44) {
    fy = 107
    faceSize = 0.84
  }
  if (k === 25) {
    fy = 100
    faceSize = 0.76
  }
  if (k === 35) faceSize = 0.79
  if (k === 33) {
    fy = 115
    faceSize = 0.77
  }
  if (k === 36) fy = 120
  if (k === 10 || k === 24) fy = 118
  if (k === 41) fy = 119
  if (k === 7) fy = 119
  const dx = k === 46 ? -18 : [7, 10, 23, 11, 24, 26, 29, 34, 35, 36, 38, 41, 43].includes(k) ? 0 : look * 3
  const eyesInk = (k === 10 || k === 36) && (dark || palette === 43) ? paper : mouthInk
  const pupil = (x: number, y: number, w: number, h: number) => e(x + look * 4, y, w, h, ink, 0)
  function one(side: number) {
    const separation = eye === 8 || eye === 14 ? Math.max(gap, 25) : gap
    const x = side * (k === 23 ? 39 : separation),
      y = 0
    switch (eye) {
      case 0:
        return e(x, y, 17, 22, paper, 4.8) + pupil(x, y + 1, 8.8, 13.8)
      case 1:
        return e(x, y, 7.6, 13.5, eyesInk, 0)
      case 2:
        return o(x, y, 17, paper, 4.8) + pupil(x, 0, 9, 10)
      case 3:
        return move(x, 0, p('M-12 4Q0 -14 12 4', 'none', 6.4, eyesInk))
      case 4:
        return side === 1
          ? move(x, 0, p('M10 -6L-9 1L10 6', 'none', 6, eyesInk))
          : e(x, 0, 8.5, 13.5, eyesInk, 0)
      case 5:
        return move(
          x,
          0,
          p('M-17 -4L17 -4C18 25 -18 25 -17 -4Z', paper, 4.8) +
            pupil(0, 4, 7, 8) +
            p('M-18 -4H18', 'none', 4.8),
        )
      case 6:
        return e(x, 0, 12.6, 16, eyesInk, 0) + o(x - 3, -6, 4, eyesInk === ink ? paper : ink, 0)
      case 7:
        return o(x, 0, 8, eyesInk, 0) + move(x, 0, p('M-8 -18Q-2 -23 5 -20', 'none', 4, eyesInk), side * 12)
      case 8:
        return o(x, 0, 21, paper, 5) + pupil(x, y, 7, 10)
      case 11:
        return move(x, 0, p('M-18 0Q0 -26 18 0Q0 26 -18 0Z', paper, 4) + e(look * 3, 0, 6.6, 9.3, ink, 0))
      case 12:
        return move(x, 0, e(0, 0, 15, 19, ink, eyesInk === paper ? 3 : 0, paper) + spark(0, -2, paper, 0.67))
      case 13:
        return move(x, 0, p('M-12 -2Q0 12 12 -2', 'none', 6, eyesInk))
      case 14:
        return move(
          x,
          0,
          p('M-21 -10H21L18 6C16 20 -14 19 -17 6Z', ink, 3.5, eyesInk) + p('M-9 4L-3 -4', 'none', 4, paper),
        )
      default:
        throw new RangeError('Invalid eye type')
    }
  }
  let face = ''
  if (eye >= 0) {
    if (eye === 9) face = o(0, -3, 30, paper, 5.5) + pupil(0, -3, 15, 18) + o(look * 4 - 5, -10, 5, paper, 0)
    else if (eye === 10)
      face = repeat(3, (i) => o((i - 1) * 36, 0, 17, paper, 4.8) + pupil((i - 1) * 36, 0, 8, 11))
    else if (eye === 8 || eye === 14)
      face = p('M-52 -4L-31 -2H31L52 -4', 'none', 6, eyesInk) + one(-1) + one(1)
    else face = one(-1) + one(1)
    if (![5, 18, 22, 38].includes(k) && mark !== 5 && eye !== 10) {
      const x = [0, 15, 30, 32, 40, 47].includes(k) ? 42 : k === 23 ? 57 : 48
      let cheekArt =
        mark <= 2
          ? e(x, 19, 11, 6.8, cheek, 0)
          : mark === 3
            ? o(x - 4, 18, 2.7, eyesInk, 0) + o(x + 4, 14, 2.6, eyesInk, 0) + o(x + 6, 22, 2.3, eyesInk, 0)
            : move(x, 19, p('M-7 -3V4M0 -3V4M7 -3V4', 'none', 3.7, cheek), 20)
      face = cheekArt + g('scale(-1 1)', cheekArt) + face
    }
  }
  let smile = ''
  const lip = (s: string, w = 5.4) => p(s, 'none', w, mouthInk)
  switch (m) {
    case 0:
      smile = lip('M-15 -4Q-1 12 15 -4')
      break
    case 1:
      smile =
        p('M-15 -6H15Q11 17 0 13Q-12 15 -15 -6Z', ink, 4, mouthInk) + p('M-8 6Q-1 1 8 6Q1 18 -8 6Z', pink, 0)
      break
    case 2:
      smile = lip('M-17 0Q-10 12 0 0Q10 12 17 0', 5)
      break
    case 3:
      smile = lip('M-9 1Q4 5 11 -5')
      break
    case 4:
      smile = p('M-22 -5L22 -5Q18 12 0 12Q-18 12 -22 -5Z', paper, 4.6) + p('M0 -4V10', 'none', 3)
      break
    case 5:
      smile = e(0, 1, 7.5, 9, ink, 3.5, mouthInk)
      break
    case 6:
      smile = p('M-20 -4L-13 9L-6 0M20 -4L13 9L6 0', paper, 3.9) + lip('M-23 -6Q0 5 23 -6', 4.8)
      break
    case 7:
      smile = lip('M-9 1H9')
      break
    case 8:
      smile = p('M-8 0V9C-8 20 8 20 8 9V-1', pink, 4) + lip('M-18 -4Q0 4 18 -4')
      break
    case 9:
      smile = e(0, 0, 11, 8, k === 17 ? '#FF977D' : pink, 4.5)
      break
    case 10:
      smile = lip('M-21 -2Q0 11 21 -5') + p('M-5 4L-4 13H5L6 3Z', paper, 4)
      break
    case 11:
      smile = lip('M-13 4Q-6 -8 0 2Q7 -8 13 4')
      break
    case 12:
      smile = p('M-18 -6Q0 -1 18 -6Q13 13 0 13Q-13 13 -18 -6Z', paper, 4)
      break
  }
  const mouthGap = tall
    ? 37
    : eye === 9
      ? 44
      : [2, 10, 12].includes(eye)
        ? 32
        : [5, 6, 14].includes(eye)
          ? 30
          : 26
  // A fixed nose must keep its mouth even when the eye spacing is randomized.
  const fixedY = { 7: 162, 10: 160, 23: 169, 24: 160, 35: 132, 36: 167, 38: 168, 41: 157, 43: 162 }[k]
  const my = fixedY === undefined ? mouthGap : (fixedY - fy) / ((faceSize * size) / 100)
  face += move(0, my, smile)
  const torso = p('M42 271C44 203 77 174 120 174C163 174 196 199 198 271Z', c)
  const tee = [
    p('M54 217H186L190 227H50ZM47 237H193V248H47Z', d, 0),
    p('M89 188Q120 249 151 188Z', d, 5),
    repeat(3, (j) => repeat(5, (i) => o(i * 24 + 65 + (j % 2) * 12, 215 + j * 18, 5, d, 0))),
    p('M84 200V262M156 200V262', 'none', 12, d) + both(o(84, 222, 4, ink, 0)),
    p('M74 216L70 248M166 216L170 248', 'none', 5) + o(120, 222, 5, d, 0),
    both(p('M70 207L110 201L120 215L91 233Z', d, 4)) + o(120, 218, 7, c, 4),
    p('M61 207L120 238L179 207', 'none', 10, d),
    both(p('M96 192V250M71 202V250', 'none', 12, d)),
  ][shirt]
  const body = torso + tee + p('M42 271C44 203 77 174 120 174C163 174 196 199 198 271', 'none', 6)
  const art = back + head + detail + move(120 + dx, fy, face, 0, (faceSize * size) / 100) + front
  const raw =
    move(offset * 0.42, 0, body) +
    move(120 + offset, 128 + lift, g('scale(' + (flip ? -1 : 1) + ' 1) translate(-120 -128)', art), turn)
  // Conservative head extents in the 240-unit viewBox, including tilt and props.
  // Scale the whole portrait about its center to keep the head connected to the shirt.
  const extent = round ? circleExtent[k] : squareExtent[k]
  const portrait = extent > 116 ? move(120, 120, move(-120, -120, raw), 0, 116 / extent) : raw
  const content = rect(0, 0, 240, 240, 0, bg, 0) + portrait
  if (!round) return content
  const maskId = clipId ?? 'aveltar-' + random(t.seed)(4294967296).toString(36)
  return (
    '<defs><clipPath id="' +
    maskId +
    '"><circle cx="120" cy="120" r="120"/></clipPath></defs><g clip-path="url(#' +
    maskId +
    ')">' +
    content +
    '</g>'
  )
}

export function svgDocument(content: string, pixels: number) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="' +
    pixels +
    '" height="' +
    pixels +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    content +
    '</svg>'
  )
}
