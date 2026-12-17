// Physical dimensions use a common unit for all parts of the workstation.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi = Math.PI
const basic = (color, settings = {}) => new T.MeshBasicMaterial({ color, ...settings })
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function mesh(parent, geo, material, x, y, z) {
  const m = new T.Mesh(geo, material)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
function box(parent, mat, w, h, d, x, y, z, r = 0.025) {
  return mesh(parent, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), mat, x, y, z)
}
function plane(parent, mat, w, h, x, y, z) {
  return mesh(parent, new T.PlaneGeometry(w, h), mat, x, y, z)
}
function cylinder(parent, mat, r, h, x, y, z) {
  const o = mesh(parent, new T.CylinderGeometry(r, r, h, 48), mat, x, y, z)
  o.rotation.x = pi / 2
  return o
}
function array(parent, shape, mat, parts) {
  const batch = new T.InstancedMesh(shape, mat, parts.length)
  const o = new T.Object3D()
  parts.forEach(([x, y, z, w = 1, h = 1, d = 1], i) => {
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.updateMatrix()
    batch.setMatrixAt(i, o.matrix)
  })
  parent.add(batch)
  return batch
}
function texture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function stops(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function glow(c, x, y, r, colors) {
  c.fillStyle = stops(c.createRadialGradient(x, y, 0, x, y, r), colors)
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function circle(c, x, y, r, fill, stroke, width = 1) {
  c.beginPath()
  c.arc(x, y, r, 0, pi * 2)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
}
// Analytic studio softboxes give even tiny machined bevels a travelling reflection.
function metal(color, polish = 0.5) {
  const tone = new T.Color(color).convertLinearToSRGB()
  return new T.ShaderMaterial({
    uniforms: { tone: { value: tone }, polish: { value: polish } },
    vertexShader: `varying vec3 vNormal,vEye,vLocal;
  void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    vEye=-pos.xyz;
    vNormal=normalMatrix*normal;
    vLocal=position;
    gl_Position=projectionMatrix*pos;
  }`,
    fragmentShader: `varying vec3 vNormal,vEye,vLocal;
 uniform float polish;uniform vec3 tone;
 void main(){
   vec3 N=normalize(vNormal), V=normalize(vEye);
   vec3 R=reflect(-V,N);
   float strip=pow(max(0.,dot(R,normalize(vec3(-.52,.57,.44)))),12.);
   float edge=pow(1.-abs(dot(N,V)),3.);
   float rim=pow(max(0.,dot(N,normalize(vec3(.66,.73,.14)))),7.);
   float sheen=.54+.22*sin(vLocal.x*1.4+vLocal.z+vLocal.y*.13);
   vec3 gold=vec3(1.,.78,.49);
   vec3 rgb=tone*(.35+.63*max(0.,N.y)+sheen*.63);
   rgb+=polish*(vec3(1.,.96,.90)*(.69*strip+edge*sheen*.62)
     +gold*(.5*rim+.19*pow(max(0.,N.y),8.)*sheen));
   rgb+=.19*polish*gold*pow(max(0.,dot(N,normalize(vec3(-1.,.66,.12)))),6.);
   gl_FragColor=vec4(rgb,1.);
  }`,
  })
}

function fanArt() {
  const rotor = texture(384, 384, (c) => {
    c.translate(192, 192)
    for (let i = 0; i < 9; i++) {
      c.rotate((pi * 2) / 9)
      c.fillStyle = stops(c.createLinearGradient(-36, -163, 49, -49), [
        '#86683d',
        '#342817',
        '#121113',
        '#272629',
      ])
      c.beginPath()
      c.moveTo(-13, -32)
      c.bezierCurveTo(-37, -65, -42, -142, -8, -170)
      c.quadraticCurveTo(44, -170, 81, -138)
      c.quadraticCurveTo(10, -126, 14, -35)
      c.closePath()
      c.fill()
      c.strokeStyle = '#ad8447'
      c.lineWidth = 1
      c.stroke()
    }
    circle(c, 0, 0, 44, '#110f0d', '#85663c', 2)
    circle(c, 0, 0, 34, '#19191a', '#443421', 1)
  })
  const halo = texture(512, 512, (c) => {
    const gold = stops(c.createLinearGradient(55, 50, 470, 470), [
      '#a36c30',
      '#ffebbc',
      '#fff7d4',
      '#c88537',
      '#ffcd89',
    ])
    c.shadowColor = '#ffac3b'
    for (const blur of [49, 24, 11, 5]) {
      c.shadowBlur = blur
      circle(c, 256, 256, 198, null, gold, blur === 49 ? 14 : 8)
    }
    c.shadowBlur = 0
    circle(c, 256, 256, 211, null, '#fbcb89', 2)
    circle(c, 256, 256, 180, null, '#ffc572aa', 1.5)
  })
  return { rotor, halo }
}

function makeKeyboard(scene, metallic, shell, dark) {
  const keyboard = group(scene, -1.15, 0.05, 2.82)
  keyboard.rotation.y = 0.14
  keyboard.rotation.x = 0.079
  box(keyboard, metallic, 4.07, 0.13, 1.31, 0, 0.035, 0, 0.06)
  box(keyboard, shell, 4.04, 0.105, 1.29, 0, 0.085, 0, 0.044)
  box(keyboard, basic('#866337'), 3.948, 0.019, 1.209, 0, 0.133, 0, 0)
  const rows = [
    'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 del home end',
    '~ 1 2 3 4 5 6 7 8 9 0 - = back ins',
    'tab Q W E R T Y U I O P [ ] | pgup',
    'caps A S D F G H J K L : " enter pgdn',
    'shift Z X C V B N M , . / shift ↑ end',
    'ctrl alt cmd _ cmd alt fn ctrl ← ↓ →',
  ]
  const units = { back: 1.9, tab: 1.65, caps: 1.8, enter: 2.1, shift: 1.98, _: 6 }
  let keys = []
  const map = texture(1728, 540, (c, w, h) => {
    rows.forEach((row, i) => {
      const labels = row.split(' ')
      const step = w / labels.reduce((a, l) => a + (units[l] || 1), 0)
      let x = 0
      labels.forEach((l) => {
        const size = step * (units[l] || 1)
        keys.push([
          ((x + size * 0.5) / w) * 3.92 - 1.96,
          0.201,
          (i - 2.5) * 0.2,
          ((size / w) * 3.92 - 0.015) / 0.228,
          1,
          1,
        ])
        c.fillStyle = l === 'esc' ? '#edc379' : '#232225'
        c.beginPath()
        c.roundRect(x + 6, i * 90 + 6, size - 12, 78, 9)
        c.fill()
        c.lineWidth = 2
        c.strokeStyle = '#6a6258'
        c.stroke()
        c.fillStyle = l === 'esc' ? '#18130c' : '#e0d3c1'
        c.textAlign = 'center'
        c.font = l.length > 1 ? '23px Arial' : '31px Arial'
        c.fillText(l === '_' ? '' : l, x + size * 0.5, i * 90 + 54)
        x += size
      })
    })
  })
  array(keyboard, new RoundedBoxGeometry(0.228, 0.125, 0.184, 1, 0.019), basic('#100f0f'), keys)
  plane(keyboard, basic('#ffffff', { map, transparent: true }), 3.92, 1.2, 0, 0.266, 0).rotation.x = -pi / 2
  const mouse = group(scene, 1.76, 0.061, 2.78)
  mouse.rotation.y = -0.25
  const top = mesh(mouse, new T.SphereGeometry(0.47, 28, 18), dark, 0, 0.002, 0)
  top.scale.set(0.72, 0.57, 1.18)
  const wheel = cylinder(mouse, metallic, 0.093, 0.044, 0, 0.244, -0.148)
  wheel.rotation.y = pi / 2
  wheel.rotation.x = 0
  box(mouse, basic('#080808'), 0.025, 0.018, 0.25, 0, 0.209, -0.305, 0.008).rotation.x = -0.61
  box(mouse, basic('#c99751'), 0.12, 0.012, 0.025, 0, 0.253, 0.163, 0)
  return { keyboard, mouse }
}

export async function makeDesktop() {
  const scene = new T.Scene()
  const [wallpaper, logo] = await Promise.all(
    ['/silk.webp', '/logo.webp'].map(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      return img
    }),
  )
  const satin = metal('#423f3c', 0.63),
    edge = metal('#99948b', 0.95),
    shell = metal('#202020', 0.34)
  const black = basic('#080809'),
    dark = metal('#141417', 0.21),
    brass = metal('#b58c50', 1)
  const light = basic('#ffda91')
  const tower = group(scene, 2.86, 0.055, -1.15)
  tower.rotation.y = 0.455
  tower.scale.y = 1.094
  box(tower, shell, 2.08, 4.81, 3.57, 0, 2.51, 0, 0.09)
  for (const x of [-0.79, 0.79]) for (const z of [-1.44, 1.44]) box(tower, dark, 0.31, 0.21, 0.37, x, 0.04, z)
  const glass = group(tower, -1.049, 0, 0)
  glass.rotation.y = -pi / 2
  for (const x of [-1.68, 1.68]) box(glass, shell, 0.09, 4.63, 0.265, x, 2.515, 0.124)
  for (const y of [0.255, 4.79]) box(glass, shell, 3.42, 0.093, 0.266, 0, y, 0.125)
  box(glass, black, 3.36, 4.57, 0.035, 0, 2.515, 0, 0.015)
  box(glass, shell, 3.21, 0.82, 0.091, 0, 0.64, 0.05)
  box(glass, satin, 2.69, 0.22, 0.12, 0.08, 2.1, 0.06)
  box(glass, light, 1.95, 0.025, 0.045, 0.57, 2.181, 0.129, 0)
  box(glass, dark, 1.51, 1.29, 0.08, -0.4, 3.42, 0.08)
  box(glass, light, 0.83, 0.038, 0.071, 1.035, 2.14, 0.13)
  for (let i = 0; i < 4; i++) {
    box(glass, satin, 0.135, 1.63, 0.066, 0.58 + i * 0.19, 3.386, 0.075)
    box(glass, light, 0.03, 1.47, 0.05, 0.61 + i * 0.19, 3.38, 0.112)
  }
  for (let i = 0; i < 2; i++) {
    const curve = new T.CatmullRomCurve3(
      [
        [-0.1, 3.43, 0.11],
        [0.5, 2.92 + i * 0.23, 0.18],
        [1.21, 3.32 + i * 0.15, 0.15],
        [1.28 + i * 0.15, 4.42, 0.16],
      ].map((v) => new T.Vector3(...v)),
    )
    mesh(glass, new T.TubeGeometry(curve, 22, 0.067, 8, false), satin, 0, 0, 0)
  }
  const fan = fanArt()
  const disks = [],
    emissive = []
  function cooling(parent, x, y, z, size) {
    const unit = group(parent, x, y, z)
    unit.scale.setScalar(size)
    cylinder(unit, black, 0.64, 0.022, 0, 0, 0)
    const blade = plane(
      unit,
      basic('#ffffff', { map: fan.rotor, transparent: true, depthWrite: false }),
      1.16,
      1.16,
      0,
      0,
      0.02,
    )
    const ring = plane(
      unit,
      basic('#ffffff', { map: fan.halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
      1.51,
      1.51,
      0,
      0,
      0.038,
    )
    blade.renderOrder = 1
    ring.renderOrder = 2
    disks.push(blade)
    emissive.push(ring.material)
  }
  cooling(glass, -0.07, 3.49, 0.175, 0.92)
  cooling(glass, -1.11, 4.09, 0.165, 0.69)
  const tint = texture(512, 512, (c, w, h) => {
    c.fillStyle = stops(c.createLinearGradient(23, 0, 465, 512), [
      '#a3998745',
      '#1d1d2390',
      '#121113b0',
      '#4f40345e',
      '#13121593',
    ])
    c.fillRect(0, 0, w, h)
  })
  const windowPane = plane(
    glass,
    basic('#ffffff', { map: tint, transparent: true }),
    3.37,
    4.56,
    0,
    2.515,
    0.253,
  )
  windowPane.renderOrder = 3
  for (const x of [-1.58, 1.58])
    for (const y of [0.362, 4.659]) cylinder(glass, satin, 0.044, 0.032, x, y, 0.26)
  box(tower, satin, 2.031, 4.793, 0.105, 0, 2.507, 1.808, 0.05)
  box(tower, dark, 1.981, 4.746, 0.082, 0, 2.51, 1.852, 0.04)
  box(tower, black, 1.86, 4.275, 0.018, 0, 2.315, 1.903, 0)
  for (let i = 0; i < 3; i++) cooling(tower, 0, 0.945 + 1.364 * i, 1.933, 1.07)
  // Thin tinted perforated steel over the intake fans.
  const grillMap = texture(384, 880, (c, w, h) => {
    c.fillStyle = '#0f0e0e'
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'destination-out'
    c.beginPath()
    for (let j = 0; j < 111; j++)
      for (let i = 0; i < 48; i++) {
        const x = i * 8 + ((4 * j) % 8)
        c.moveTo(x + 3.65, j * 8)
        c.arc(x, j * 8, 3.65, 0, pi * 2)
      }
    c.fill()
  })
  const grill = plane(
    tower,
    basic('#ffffff', { map: grillMap, transparent: true, opacity: 0.48 }),
    1.87,
    4.26,
    0,
    2.313,
    1.985,
  )
  grill.renderOrder = 3
  for (const x of [-0.95, 0.95]) box(tower, satin, 0.05, 4.69, 0.128, x, 2.51, 1.944, 0.019)
  box(tower, shell, 1.874, 0.369, 0.111, 0, 4.646, 1.936)
  box(tower, brass, 1.83, 0.011, 0.04, 0, 4.45, 1.985, 0)
  array(
    tower,
    new T.BoxGeometry(0.028, 0.007, 2.91),
    black,
    Array.from({ length: 34 }, (_, i) => [-0.815 + 0.05 * i, 4.916, -0.067]),
  )
  for (const x of [-0.69, -0.42]) {
    box(tower, satin, 0.216, 0.094, 0.03, x, 4.631, 1.989, 0.009)
    box(tower, black, 0.184, 0.066, 0.024, x, 4.631, 2.003, 0.005)
    box(tower, basic('#7e6443'), 0.155, 0.016, 0.008, x, 4.644, 2.019, 0)
  }
  cylinder(tower, black, 0.057, 0.04, -0.135, 4.63, 1.99)
  cylinder(tower, satin, 0.067, 0.026, 0.153, 4.63, 1.991)
  const button = group(tower, 0.613, 4.635, 2.019)
  cylinder(button, black, 0.16, 0.081, 0, 0, 0)
  cylinder(button, satin, 0.141, 0.05, 0, 0, 0.024)
  const glyph = texture(192, 192, (c) => {
    c.lineWidth = 10
    c.strokeStyle = '#ffe4a0'
    c.lineCap = 'round'
    c.beginPath()
    c.arc(96, 99, 46, -1, pi + 1)
    c.moveTo(96, 38)
    c.lineTo(96, 89)
    c.stroke()
    circle(c, 96, 96, 87, null, '#fff1c8', 5)
  })
  const power = plane(button, basic('#ffffff', { map: glyph, transparent: true }), 0.313, 0.313, 0, 0, 0.055)
  const bulb = texture(128, 128, (c) => glow(c, 64, 64, 64, ['#ffc778', '#e6934166', '#d0811800']))
  const flare = plane(
    button,
    basic('#ffffff', { map: bulb, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    0.92,
    0.92,
    0,
    0,
    0.06,
  )

  const monitor = group(scene, -1.587, 0, 0.829)
  monitor.rotation.y = 0.337
  box(monitor, shell, 2.48, 0.075, 1.12, 0, 0.071, 0.011, 0.036)
  box(monitor, satin, 2.4, 0.042, 1.24, 0, 0.027, 0.031)
  box(monitor, shell, 0.565, 1.69, 0.31, 0, 0.933, -0.24, 0.06)
  box(monitor, satin, 0.049, 1.64, 0.295, -0.246, 0.933, -0.24)
  box(monitor, satin, 6.077, 3.569, 0.189, 0, 2.86, -0.01, 0.086)
  box(monitor, dark, 6.059, 3.537, 0.155, 0, 2.86, 0.052, 0.065)
  box(monitor, black, 6.015, 3.49, 0.056, 0, 2.86, 0.121, 0.024)
  box(monitor, shell, 6.019, 0.155, 0.065, 0, 1.174, 0.132, 0.022)
  const wordmark = texture(224, 52, (c) => {
    c.font = 'bold 40px Arial'
    c.textAlign = 'center'
    c.fillStyle = '#bcb3a4'
    c.fillText('G A R V', 112, 42)
  })
  plane(monitor, basic('white', { map: wordmark, transparent: true }), 0.44, 0.095, 0, 1.177, 0.168)
  box(monitor, light, 0.05, 0.015, 0.01, 2.845, 1.176, 0.168, 0)
  const heroMap = new T.Texture(wallpaper)
  heroMap.colorSpace = T.SRGBColorSpace
  heroMap.needsUpdate = true
  const screen = plane(monitor, basic('#ffffff', { map: heroMap }), 5.9, 3.31, 0, 2.905, 0.159)
  const { keyboard, mouse } = makeKeyboard(scene, satin, shell, dark)
  // Elliptical contact shadows and scattered light on the smoked work surface.
  const shadowMat = basic('white', {
    map: texture(256, 256, (c) =>
      glow(c, 128, 128, 128, ['#000000', '#000000fb', '#000000a0', '#00000028', '#00000000']),
    ),
    transparent: true,
    depthWrite: false,
  })
  function ground(parent, w, d, x, z, mat = shadowMat, y = 0.006) {
    const q = plane(parent, mat, w, d, x, y, z)
    q.rotation.x = -pi / 2
    q.renderOrder = -1
    return q
  }
  ground(scene, 11.8, 5.8, -0.18, 0.6)
  ground(monitor, 5.9, 2.49, 0, 0.07)
  ground(tower, 5.12, 6.15, 0, 0, shadowMat, -0.047)
  ground(scene, 6.2, 2.66, -1.2, 2.92)
  ground(scene, 1.6, 1.77, 1.8, 2.8)
  ground(scene, 2.94, 1.28, -1.3, 0.765)
  const pool = basic('white', {
    map: bulb,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0.24,
  })
  ground(tower, 2.56, 3.34, 0, 2.142, pool, -0.035)
  ground(
    scene,
    6,
    3.3,
    -1.74,
    0.8,
    basic('#9f793d', {
      map: bulb,
      blending: T.AdditiveBlending,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
    0.011,
  )
  return { scene, button, power, flare, screen, heroMap, logo, disks, emissive, light, pool }
}
