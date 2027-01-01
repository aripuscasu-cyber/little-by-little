import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/* 365 glossy discs, one per day: they form a globe, break open and settle as the year. */

export const COUNT = 365
const R = 3
const T_BREAK = 2.9, T_TRAVEL = 1.25, T_SWEEP = 2.3
export const T_DONE = T_BREAK + T_SWEEP + T_TRAVEL

const WORDS = ['trink\nWasser', '10\nSeiten', 'Sport', 'lernen', 'spare\n5 €', 'früh\nschlafen', 'sag\ndanke', 'atmen', 'Reise', 'tanzen', 'ruf\nmal an', 'schreib\nes auf', 'dehnen', 'Musik', 'Sonne', 'träum\ngroß']

/** White words on black, 4 by 4; the shader uses it as a mask. */
function wordTexture(own: string[]) {
  // Short habits of your own take the first places.
  const mine = own.filter(w => w.length <= 10).slice(0, 8), list = [...mine, ...WORDS.filter(w => !mine.includes(w.toLowerCase()))].slice(0, 16)
  const s = 1024, cell = s / 4, c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  g.fillStyle = '#000'; g.fillRect(0, 0, s, s)
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'
  list.forEach((w, i) => {
    const lines = w.split('\n'), longest = Math.max(...lines.map(l => l.length))
    const size = Math.min(64, 250 / longest)
    g.font = `700 ${size}px "Inter Variable", sans-serif`
    lines.forEach((l, n) => g.fillText(l, (i % 4 + .5) * cell, (Math.floor(i / 4) + .5) * cell + (n - (lines.length - 1) / 2) * size * 1.02))
  })
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

/** Exactly 365 points on a honeycomb grid inside the digits of the year. */
function numberPoints(year: string) {
  const W = 1200, H = 420, c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.font = '800 400px "Inter Variable", Arial, sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  const fit = Math.min(1, (W - 20) / g.measureText(year).width)
  g.font = `800 ${400 * fit}px "Inter Variable", Arial, sans-serif`
  g.fillText(year, W / 2, H / 2)
  // Round digits dip below the baseline; keeping to the height of the "2" gives every digit a clean edge.
  const box = g.measureText('2'), top = H / 2 - box.actualBoundingBoxAscent, bottom = H / 2 + box.actualBoundingBoxDescent
  const px = g.getImageData(0, 0, W, H).data
  const sample = (s: number) => {
    const out: [number, number][] = []
    for (let row = 0, y = top + s * .45; y < bottom - s * .3; row++, y += s * .9) for (let x = s / 2 + (row % 2 ? s / 2 : 0); x < W; x += s)
      if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 130) out.push([x, y])
    return out
  }
  let s = 34, pts = sample(s)
  while (pts.length < COUNT && s > 8) { s -= .15; pts = sample(s) }
  // The grid rarely hits 365 exactly: drop the discs that stick out of the digits the most.
  const cover = ([x, y]: [number, number]) => {
    let n = 0
    for (let a = 0; a < 24; a++) n += px[(Math.round(y + Math.sin(a * .2618) * s * .5) * W + Math.round(x + Math.cos(a * .2618) * s * .5)) * 4 + 3] > 130 ? 1 : 0
    return n
  }
  pts = pts.map(p => ({ p, c: cover(p) })).sort((a, b) => b.c - a.c).slice(0, COUNT).map(x => x.p)
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const k = 9 / W
  return { points: pts.map(([x, y]) => new THREE.Vector3((x - W / 2) * k, (H / 2 - y) * k, 0)), gap: s * k }
}

function discGeometry() {
  const pts: THREE.Vector2[] = [], N = 20
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / N
    pts.push(new THREE.Vector2(Math.max(0, Math.cos(a)) ** .5, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .8 * .2))
  }
  const g = new THREE.LatheGeometry(pts, 36)
  g.rotateX(Math.PI / 2)
  return g
}

const smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10) }
const PINK = ['#d94f72', '#ee7488', '#f59a92', '#f8b48a', '#f5c777', '#eda6b4', '#c487c4'].map(c => new THREE.Color(c))
const ramp = (stops: THREE.Color[], t: number, out: THREE.Color) => {
  const x = Math.min(.9999, Math.max(0, t)) * (stops.length - 1), i = Math.floor(x)
  return out.copy(stops[i]).lerp(stops[i + 1], x - i)
}

export function createScene(canvas: HTMLCanvasElement, opts: { calm: boolean; onCount: (n: number) => void; year: string; own: string[] }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 60)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), .04)
  scene.environment = env.texture
  scene.environmentIntensity = .34
  scene.add(new THREE.HemisphereLight('#ffffff', '#f0c4b4', 1.15))
  const sun = new THREE.DirectionalLight('#fff4ea', 1.25)
  sun.position.set(-4, 6, 8)
  scene.add(sun)

  const words = wordTexture(opts.own)
  const material = new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .9, clearcoatRoughness: .18 })
  material.onBeforeCompile = sh => {
    sh.uniforms.words = { value: words }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float word; varying float vWord; varying vec3 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWord = word; vAt = position;')
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D words; varying float vWord; varying vec3 vAt;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vAt.z > .1) {
          vec2 uv = clamp(vAt.xy * .56 + .5, 0., 1.);
          float w = floor(vWord + .5);
          vec2 cell = vec2(mod(w, 4.), 3. - floor(w / 4.));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), texture2D(words, (cell + uv) / 4.).r * .92);
        }`)
  }
  const geometry = discGeometry()
  geometry.setAttribute('word', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: COUNT }, (_, i) => (i * 7 + Math.floor(i / 16)) % 16)), 1))
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT)
  mesh.frustumCulled = false
  const group = new THREE.Group()
  group.add(mesh)
  scene.add(group)

  const { points, gap } = numberPoints(opts.year)
  const up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(), side = new THREE.Vector3(), tip = new THREE.Quaternion(), golden = Math.PI * (3 - Math.sqrt(5))
  const discs = Array.from({ length: COUNT }, (_, i) => {
    // Spiral from the point facing the viewer to a little past the edge; the far side is never seen.
    const z = 1 - ((i + .5) / COUNT) * 1.34, r = Math.sqrt(1 - z * z), a = i * golden
    const n = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z)
    const quat = new THREE.Quaternion().setFromRotationMatrix(m.lookAt(n, new THREE.Vector3(), up))
    // Tip every disc like a scale, so each one lies over the next instead of cutting into it.
    quat.premultiply(tip.setFromAxisAngle(side.set(-n.y, n.x, 0).normalize(), .3))
    const edge = Math.acos(z) / 1.42
    return { home: n.clone().multiplyScalar(R), n, quat, edge, color: ramp(PINK, edge, new THREE.Color()), target: points[i], delay: 0, seed: Math.abs(Math.sin(i * 127.1) * 43758.5) % 1, push: new THREE.Vector3(), vel: new THREE.Vector3(), flip: 0 }
  })
  // Send each disc to a target on its own side of the globe, so the streams stay readable.
  const order = [...discs].sort((a, b) => a.home.x - b.home.x + (a.seed - b.seed) * 2.4)
  const half = 4.5
  order.forEach((d, i) => { d.target = points[i]; d.delay = ((points[i].x + half) / (2 * half)) * T_SWEEP + (d.seed - .5) * .35 })

  let fit = 1, wide = 1
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const visible = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(20)) * camera.aspect
    fit = Math.min(1, (visible * .8) / 9)
    wide = Math.min(1, (visible * .9) / (2 * R))
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false }
  const move = (e: PointerEvent) => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = -((e.clientY / innerHeight) * 2 - 1); mouse.on = true }
  const leave = () => { mouse.on = false }
  addEventListener('pointermove', move)
  document.documentElement.addEventListener('pointerleave', leave)

  const pos = new THREE.Vector3(), q = new THREE.Quaternion(), spin = new THREE.Quaternion(), flat = new THREE.Quaternion(), scale = new THREE.Vector3()
  const color = new THREE.Color(), end = new THREE.Color(), white = new THREE.Color('#ffe0d4'), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), axis = new THREE.Vector3()
  const word = [PINK[0], PINK[1], PINK[3], PINK[5]]
  let time = opts.calm ? T_DONE + 1 : 0, last = performance.now(), raf = 0, counted = -1

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(.1, (now - last) / 1000)
    last = now
    time += dt
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 5)
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 5)
    const settled = smooth((time - T_BREAK) / (T_SWEEP + T_TRAVEL))
    camera.position.z = 6.1 + 3.9 * smooth(time / 2.9)
    group.rotation.set(-mouse.y * (.3 - .18 * settled), mouse.x * (.38 - .22 * settled), (1 - settled) * time * .05)
    group.scale.setScalar(wide + (fit - wide) * settled)

    group.updateMatrixWorld()
    ray.setFromCamera(new THREE.Vector2(mouse.x, mouse.y), camera)
    plane.constant = -R * .8 * (1 - settled)
    const touching = mouse.on && ray.ray.intersectPlane(plane, hit) !== null
    if (touching) group.worldToLocal(hit)
    const reach = 1.5 - .5 * settled

    for (let i = 0; i < COUNT; i++) {
      const d = discs[i]
      const t = opts.calm ? 1 : Math.min(1, Math.max(0, (time - T_BREAK - d.delay) / T_TRAVEL)), p = smooth(t)
      const loosen = smooth((time - T_BREAK + .5) / .9) * (1 - p)
      const arc = Math.sin(Math.PI * p)
      pos.copy(d.home).multiplyScalar(1 + loosen * (.03 + d.seed * .16) + Math.sin(time * 1.4 + d.seed * 20) * .006)
      pos.lerp(d.target, p)
      pos.x += arc * (d.seed - .5) * 1.1
      pos.y += arc * Math.sin(d.seed * 40) * .7
      pos.z += arc * (.5 + d.seed * 1.4)

      let fx = 0, fy = 0, fz = 0
      if (touching) {
        const dx = pos.x - hit.x, dy = pos.y - hit.y, dist = Math.hypot(dx, dy)
        if (dist < reach && (p === 1 || d.n.z > 0)) { const f = (1 - dist / reach) ** 2; fx = (dx / (dist + .05)) * f * .55; fy = (dy / (dist + .05)) * f * .55; fz = f * .8 }
      }
      d.vel.x += ((fx - d.push.x) * 60 - d.vel.x * 9) * dt
      d.vel.y += ((fy - d.push.y) * 60 - d.vel.y * 9) * dt
      d.vel.z += ((fz - d.push.z) * 60 - d.vel.z * 9) * dt
      d.push.addScaledVector(d.vel, dt)
      pos.add(d.push)

      axis.set(d.seed - .5, 1, d.seed * .6).normalize()
      spin.setFromAxisAngle(axis, arc * 2.2 + p * Math.PI * 2 + loosen * (d.seed - .5) * 1.2 + d.push.z * .9)
      q.copy(d.quat).slerp(flat, p).multiply(spin)
      const grow = smooth(time / .7 - d.edge * .3) || (opts.calm ? 1 : 0)
      scale.setScalar((.345 + (gap * .56 - .345) * smooth(p * 1.25)) * (opts.calm ? 1 : .6 + .4 * grow))
      m.compose(pos, q, scale)
      mesh.setMatrixAt(i, m)

      const x = (d.target.x + half) / (2 * half)
      ramp(word, x, end)
      const shine = Math.max(0, 1 - Math.abs(((time * .28) % 1.9) - .3 - x) * 5) * settled
      color.copy(d.color).lerp(end, p).lerp(white, shine * .75)
      mesh.setColorAt(i, color)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
    renderer.render(scene, camera)
    const n = Math.min(COUNT, Math.round((time / T_DONE) * COUNT))
    if (n !== counted) opts.onCount((counted = n))
  }
  raf = requestAnimationFrame(frame)

  return {
    replay() { if (!opts.calm && time > T_DONE) time = T_BREAK - .4 },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect()
      removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave)
      geometry.dispose(); material.dispose(); words.dispose(); env.dispose(); pmrem.dispose(); mesh.dispose(); renderer.dispose()
    },
  }
}
