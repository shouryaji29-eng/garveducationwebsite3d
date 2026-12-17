import { PerspectiveCamera, WebGLRenderer, Vector3, MathUtils } from 'three'
import { makeDesktop } from './computer'
import { writing } from './handwriting'

const clamp = (t) => Math.min(1, Math.max(0, t))
function smooth(start, end, t) {
  const v = clamp((t - start) / (end - start))
  return v * v * (3 - 2 * v)
}

// Both the real-time scene and the low-power fallback use these camera paths.
export async function studio() {
  const model = await makeDesktop()
  const { scene, screen, logo, button, flare, disks, light, emissive, power, pool, heroMap } = model
  const pen = writing(logo)
  const camera = new PerspectiveCamera(25, 1.5, 0.035, 120)
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  const start = button.getWorldPosition(new Vector3())
  const focus = new Vector3()
  const closeUp = start.clone().add(new Vector3(0.58, 0.12, 1.32))
  const rest = new Vector3(0.1, 6.65, 17.5)
  const center = new Vector3(-0.055, 2.12, 0.27)
  const screenCenter = screen.getWorldPosition(new Vector3())
  const facing = new Vector3(0, 0, 1).transformDirection(screen.matrixWorld)
  const full = new Vector3(-0.5, 5.53, 17.22)
  const aim = new Vector3(-0.03, 2.2, 0.31)
  function size(w, h) {
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }
  function running(intensity, angle) {
    flare.material.opacity = 0.52 * intensity
    power.material.color.setScalar(0.055 + intensity * 0.94)
    light.color.set('#ffdc99').multiplyScalar(0.025 + 0.975 * intensity)
    pool.opacity = 0.24 * intensity
    for (const ring of emissive) ring.opacity = intensity
    disks.forEach((disk, i) => (disk.rotation.z = -angle + 0.2 * i))
  }
  function boot(time) {
    const click = smooth(0.055, 0.19, time) - smooth(0.19, 0.34, time)
    const powerOn = smooth(0.16, 0.29, time)
    const open = smooth(0.34, 1.39, time)
    const pan = smooth(0.29, 1.38, time)
    const push = smooth(2.6, 3.04, time)
    button.position.z = 2.019 - click * 0.037
    camera.position.lerpVectors(closeUp, full, open)
    camera.position.x -= Math.sin(open * Math.PI) * 0.62
    camera.position.lerp(focus.copy(screenCenter).addScaledVector(facing, 0.98), push)
    focus.lerpVectors(start, aim, pan).lerp(screenCenter, push)
    camera.lookAt(focus)
    const fit = Math.max(1, 1.5 / camera.aspect)
    camera.fov = (2 * Math.atan(Math.tan((25 * Math.PI) / 360) * fit) * 180) / Math.PI
    camera.updateProjectionMatrix()
    running(powerOn, Math.max(0, time - 0.18) ** 1.4 * 6.4)
    screen.material.map = pen.map
    screen.material.color.setScalar(smooth(0.98, 1.38, time))
    pen.update((time - 1.305) / 1.23)
    renderer.render(scene, camera)
  }
  function home(t, progress, x = 0, y = 0) {
    button.position.z = 2.019
    screen.material.map = heroMap
    screen.material.color.setScalar(1)
    running(0.98 + Math.sin(t * 2) * 0.02, t * 2.4)
    camera.fov = 25
    camera.updateProjectionMatrix()
    const turn = progress * 0.41 + 0.082 * x
    camera.position.copy(rest)
    camera.position.x -= Math.sin(turn) * 15
    camera.position.z -= 15 * (1 - Math.cos(turn)) + progress * 1.9
    camera.position.y += progress * 4.9 + y * 0.72
    camera.lookAt(center.x + 0.25 * progress, center.y + progress * 0.19, center.z)
    renderer.render(scene, camera)
  }
  function dispose() {
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
    heroMap.dispose()
    pen.map.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
  return { renderer, size, boot, home, dispose }
}

export async function startScene(stage, state) {
  const engine = await studio()
  const canvas = engine.renderer.domElement
  let intro = state.intro,
    alive = true,
    tick = 0,
    begin,
    last = 0,
    x = 0,
    y = 0,
    limit = 1660,
    count = 0,
    sample = 0
  function resize() {
    const width = intro ? window.innerWidth : stage.clientWidth
    const height = intro ? window.innerHeight : stage.clientHeight
    if (!width || !height) return
    const ratio = Math.min(window.devicePixelRatio + 0.25, limit / width, 1300 / height, 2)
    engine.size(Math.round(width * ratio), Math.round(height * ratio))
  }
  function switchScene() {
    if (intro) document.body.append(canvas)
    else stage.append(canvas)
    canvas.className = intro ? 'focus-boot' : 'focus-home'
    canvas.style.opacity = '1'
    resize()
  }
  switchScene()
  function draw(now) {
    if (!alive) return
    begin ??= now
    const t = (now - begin) / 1000
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (intro && (t >= 3 || !state.intro)) {
      intro = false
      state.finish()
      switchScene()
    }
    if (intro) {
      engine.boot(t)
      if (t > 2.71) state.fade()
      canvas.style.opacity = String(1 - smooth(2.72, 3, t))
    } else {
      if (state.sleep) {
        tick = 0
        return
      }
      x = MathUtils.damp(x, state.x, 4.6, dt)
      y = MathUtils.damp(y, state.y, 4.6, dt)
      engine.home(t, state.progress, x, y)
      if (!stage.classList.contains('live')) stage.classList.add('live')
      if (count++ < 40) {
        sample += dt
        if (count === 40 && sample > 1.04) {
          limit = sample > 2 ? 840 : 1100
          resize()
        }
      }
    }
    tick = requestAnimationFrame(draw)
  }
  state.wake = () => {
    if (alive && !tick) tick = requestAnimationFrame(draw)
  }
  state.wake()
  const ro = new ResizeObserver(resize)
  ro.observe(stage)
  window.addEventListener('resize', resize)
  return () => {
    alive = false
    cancelAnimationFrame(tick)
    ro.disconnect()
    window.removeEventListener('resize', resize)
    engine.dispose()
    stage.classList.remove('live')
  }
}
