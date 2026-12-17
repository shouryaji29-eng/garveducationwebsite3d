import { CanvasTexture, SRGBColorSpace } from 'three'

// Each curve is traced in writing order, including the crossbar and dot.
const strokes = [
  'M111 63 C173 -36 25 9 16 106 Q13 158 71 119 Q114 87 92 83 Q76 79 60 94 L101 83 Q80 150 50 177 Q26 191 55 151 C74 132 107 127 134 91',
  'M153 87 C145 70 110 104 110 124 Q113 143 156 83 Q123 166 189 92 Q212 60 194 71 Q180 83 207 83 Q221 82 205 104 C173 153 245 126 251 77 Q204 193 291 99 Q302 88 290 78 C268 104 306 117 321 98',
  'M439 54 C499 -30 353 31 380 67 Q397 86 422 67 Q401 55 363 91 C298 164 422 143 466 92',
  'M482 88 C468 66 431 131 450 129 Q468 126 516 37 Q546 -16 512 16 C488 41 455 157 489 126 Q506 113 523 86 C480 163 535 126 558 81 Q518 174 594 91',
  'M604 93 C618 65 577 87 566 116 C557 154 608 116 632 91 C621 68 588 130 602 129 Q616 128 642 87 Q606 171 683 66 L700 36 Q621 175 710 87 Q664 164 746 86 C716 84 692 158 730 125 Q758 93 744 84 C733 83 738 122 792 87 L766 131 Q818 57 815 88 C805 118 777 155 866 98',
  'M652 73 Q696 64 725 66',
  'M718 62 l2 -4',
]
export function writing(logo) {
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 674
  const ctx = c.getContext('2d')
  const paths = strokes.map((d) => {
    const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    guide.setAttribute('d', d)
    return { curve: new Path2D(d), length: guide.getTotalLength() }
  })
  const length = paths.reduce((sum, a) => sum + a.length, 0)
  const map = new CanvasTexture(c)
  map.colorSpace = SRGBColorSpace
  let last = -1
  function update(progress) {
    const t = Math.min(1, Math.max(progress, 0))
    if (last === t) return
    last = t
    ctx.fillStyle = '#09090a'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.save()
    const glow = ctx.createRadialGradient(600, 297, 28, 600, 297, 488)
    glow.addColorStop(0, '#3c3020')
    glow.addColorStop(1, '#09090a')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.shadowColor = '#eeb96a88'
    ctx.shadowBlur = 44
    ctx.drawImage(logo, 503, 137, 194, 155)
    ctx.translate(159, 332)
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.lineWidth = 6.9
    ctx.strokeStyle = '#ffe0a6'
    ctx.shadowBlur = 14
    let ink = t * length
    for (const p of paths) {
      if (ink <= 0) break
      ctx.setLineDash([Math.min(ink, p.length) + 0.05, length + 1])
      ctx.stroke(p.curve)
      ink -= p.length
    }
    ctx.restore()
    map.needsUpdate = true
  }
  update(0)
  return { map, update }
}
