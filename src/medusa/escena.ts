import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, BackSide, FrontSide, Group, LinearFilter, Mesh, NormalBlending,
  PerspectiveCamera, Points, RepeatWrapping, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, WebGLRenderer, type Side,
} from 'three'
import piel from '../assets/portada/piel-medusa.webp'

/** Destino de la medusa: x e y en proporción a media pantalla. */
export interface Pose { x: number; y: number; escala: number; giro: number; inclina: number; opaca: number }

const RUIDO = /* glsl */ `
  float azar(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y);
  }
  float nubes(vec2 p){ return ruido(p)*0.55 + ruido(p*2.1+7.3)*0.3 + ruido(p*4.3+1.7)*0.15; }
`

/** Contracción de la campana: rápida al cerrar, lenta al abrir. */
const PULSO = /* glsl */ `
  uniform float uTiempo;
  float pulso(float fase){
    float c = fract(uTiempo * 0.36 - fase);
    return smoothstep(0.0, 0.26, c) * (1.0 - smoothstep(0.26, 1.0, c));
  }
  float radioBorde(){ return 0.985 * (1.0 - 0.17 * pulso(0.13)); }
`

function campana(lado: Side, textura: ReturnType<TextureLoader['load']>, comunes: Record<string, { value: unknown }>, interior = false) {
  const nu = 128, nv = 56
  const pos: number[] = [], idx: number[] = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(i / nu, j / nv, 0)
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + nu + 1
    idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  const m = new ShaderMaterial({
    side: lado, transparent: true, depthWrite: false, blending: NormalBlending,
    uniforms: { ...comunes, uPiel: { value: textura }, uInterior: { value: interior ? 1 : 0 } },
    vertexShader: /* glsl */ `
      ${PULSO}
      uniform float uInterior;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vVista;
      vec3 forma(vec2 q){
        float a = q.x * 6.2831853, v = q.y, f = v * 1.86;
        float r = pow(sin(min(f, 1.5708)), 0.86);
        r = mix(r, r * (1.0 - 0.10 * (f - 1.5708) / 0.29), step(1.5708, f));
        float y = cos(f) * 0.78;
        float s = pulso(v * 0.13);
        r *= 1.0 - 0.17 * s * pow(v, 1.4);
        y += 0.07 * s * (1.0 - v * 0.4);
        float onda = smoothstep(0.62, 1.0, v);
        r *= 1.0 + onda * 0.035 * cos(a * 12.0);
        y -= onda * 0.05 * (0.5 + 0.5 * cos(a * 12.0));
        r += onda * 0.02 * sin(a * 3.0 + uTiempo * 1.1);
        vec3 p = vec3(cos(a) * r, y, sin(a) * r);
        return mix(p, p * vec3(0.6, 0.62, 0.6) + vec3(0.0, 0.05, 0.0), uInterior);
      }
      void main(){
        vec2 q = position.xy;
        vec3 p = forma(q);
        float vv = max(q.y, 0.004);
        vec3 dx = forma(vec2(q.x + 0.004, vv)) - forma(vec2(q.x - 0.004, vv));
        vec3 dy = forma(vec2(q.x, vv + 0.004)) - forma(vec2(q.x, vv - 0.004));
        vNormal = normalize(normalMatrix * cross(dx, dy));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vVista = -mv.xyz; vUv = q;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${RUIDO}
      uniform sampler2D uPiel; uniform float uInterior; uniform float uOpaca;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vVista;
      void main(){
        vec3 n = normalize(vNormal); float cara = abs(dot(n, normalize(vVista)));
        float borde = 1.0 - cara;
        vec2 w = vec2(nubes(vUv * vec2(18.0, 7.0)), nubes(vUv * vec2(18.0, 7.0) + 9.0)) - 0.5;
        vec3 pintura = texture2D(uPiel, vec2(vUv.x * 2.0, 1.0 - vUv.y) + w * 0.05).rgb;
        float mancha = nubes(vec2(vUv.x * 34.0, vUv.y * 9.0));
        vec3 magenta = vec3(0.93, 0.09, 0.50), violeta = vec3(0.45, 0.16, 0.72), naranja = vec3(1.0, 0.42, 0.10);
        vec3 c = mix(magenta, pintura, 0.72);
        // nervios de la campana, como trazos de pincel seco
        float nervio = pow(abs(cos(vUv.x * 6.2831853 * 12.0)), 26.0) * smoothstep(0.12, 0.5, vUv.y);
        c = mix(c, violeta, nervio * (0.35 + 0.45 * mancha));
        c = mix(c, violeta, smoothstep(0.93, 0.985, vUv.y) * 0.85);
        c = mix(c, magenta * 0.9, smoothstep(0.35, 1.0, borde) * 0.65);
        float a = 0.52 + 0.42 * smoothstep(0.15, 0.95, borde) + (mancha - 0.5) * 0.34 + nervio * 0.2;
        if (uInterior > 0.5) {
          c = mix(naranja, pintura, 0.35); c = mix(c, vec3(0.83, 0.16, 0.05), smoothstep(0.45, 0.75, mancha));
          a = 0.62 + (mancha - 0.5) * 0.7;
        }
        c *= 0.86 + 0.3 * clamp(n.y * 0.6 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(c, clamp(a, 0.0, 0.97) * uOpaca);
        #include <colorspace_fragment>
      }`,
  })
  return new Mesh(g, m)
}

const TINTAS = { rojo: '#e2391a', naranja: '#f5821f', amarillo: '#e9c21d', violeta: '#7b35b5', rosa: '#ef4fa0', azul: '#6fa9dc' }

function tentaculos(comunes: Record<string, { value: unknown }>) {
  interface T { a: number; r: number; largo: number; ancho: number; tinta: string; cinta: number }
  const lista: T[] = []
  const anchas = ['rojo', 'amarillo', 'rosa', 'naranja', 'rojo', 'amarillo', 'violeta', 'naranja', 'rosa', 'amarillo'] as const
  anchas.forEach((t, i) => lista.push({ a: (i / anchas.length) * 6.283, r: 0.9, largo: 2.1 + ((i * 7) % 5) * 0.2, ancho: 0.085, tinta: TINTAS[t], cinta: 1 }))
  ;(['naranja', 'rosa', 'rojo', 'rosa'] as const).forEach((t, i) => lista.push({ a: (i / 4) * 6.283 + 0.4, r: 0.17, largo: 2.0 + (i % 2) * 0.35, ancho: 0.17, tinta: TINTAS[t], cinta: 1 }))
  const finos = ['violeta', 'azul', 'naranja', 'azul', 'violeta', 'rosa'] as const
  for (let i = 0; i < 30; i++) lista.push({ a: ((i + 0.5) / 30) * 6.283, r: 0.965, largo: 2.3 + ((i * 11) % 7) * 0.2, ancho: 0.017, tinta: TINTAS[finos[i % 6]], cinta: 0 })

  const pasos = 64
  const pos: number[] = [], dato: number[] = [], forma: number[] = [], color: number[] = [], idx: number[] = []
  lista.forEach((t, k) => {
    const c = new Color(t.tinta), base = pos.length / 3
    for (let j = 0; j <= pasos; j++) for (const lado of [-1, 1]) {
      pos.push(lado, j / pasos, k); dato.push(t.a, t.r, t.largo, t.ancho); forma.push(t.cinta, (k * 1.618) % 1); color.push(c.r, c.g, c.b)
    }
    for (let j = 0; j < pasos; j++) { const a = base + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('aDato', new BufferAttribute(new Float32Array(dato), 4))
  g.setAttribute('aForma', new BufferAttribute(new Float32Array(forma), 2))
  g.setAttribute('aColor', new BufferAttribute(new Float32Array(color), 3))
  g.setIndex(idx)
  const m = new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, uniforms: comunes,
    vertexShader: /* glsl */ `
      ${PULSO}
      attribute vec4 aDato; attribute vec2 aForma; attribute vec3 aColor;
      uniform float uArrastre; uniform float uSpin;
      varying vec3 vColor; varying vec2 vPos; varying float vSemilla; varying float vCinta;
      vec3 centro(float t){
        float s = aForma.y * 6.2831853, largo = aDato.z;
        float a = aDato.x - uSpin * pow(t, 1.3) * 0.9;
        float r = aDato.y * mix(1.0, radioBorde(), step(0.5, aDato.y)) * (1.0 - 0.16 * t);
        vec3 p = vec3(cos(a) * r, -0.21 - t * largo * (1.0 - 0.07 * pulso(0.2 + t * 0.35)), sin(a) * r);
        float amp = t * (0.2 + 0.12 * aForma.y);
        p.x += amp * sin(t * 5.2 - uTiempo * 1.5 + s) + 0.05 * t * sin(t * 13.0 - uTiempo * 2.2 + s);
        p.z += amp * cos(t * 4.4 - uTiempo * 1.2 + s * 1.7);
        return p;
      }
      void main(){
        float t = position.y;
        vec4 c0 = modelViewMatrix * vec4(centro(t), 1.0);
        vec4 c1 = modelViewMatrix * vec4(centro(t + 0.02), 1.0);
        // los tentáculos se quedan atrás cuando la campana se desplaza
        c0.x += uArrastre * pow(t, 1.5) * aDato.z; c1.x += uArrastre * pow(t + 0.02, 1.5) * aDato.z;
        vec2 d = normalize(c1.xy - c0.xy); vec2 lado = vec2(-d.y, d.x);
        float giro = mix(1.0, 0.42 + 0.58 * abs(cos(t * 4.0 + aForma.y * 6.28 + uTiempo * 0.5)), aForma.x);
        float fino = mix(1.0, smoothstep(0.0, 0.08, t) * (1.0 - pow(t, 2.2) * 0.86), aForma.x);
        float rizo = 1.0 + aForma.x * 0.22 * sin(t * 38.0 + position.x * 1.5 + aForma.y * 9.0);
        c0.xy += lado * position.x * aDato.w * giro * fino * rizo * length(modelMatrix[0].xyz);
        vColor = aColor; vPos = vec2(position.x, t); vSemilla = aForma.y; vCinta = aForma.x;
        gl_Position = projectionMatrix * c0;
      }`,
    fragmentShader: /* glsl */ `
      ${RUIDO}
      uniform float uOpaca;
      varying vec3 vColor; varying vec2 vPos; varying float vSemilla; varying float vCinta;
      void main(){
        float n = nubes(vec2(vPos.x * 1.6 + vSemilla * 40.0, vPos.y * 26.0 + vSemilla * 90.0));
        float seco = nubes(vec2(vPos.x * 3.0 + vSemilla * 11.0, vPos.y * 70.0));
        float filo = 1.0 - smoothstep(0.62 + (n - 0.5) * 0.7, 0.98, abs(vPos.x));
        vec3 c = mix(vColor * 0.72, mix(vColor, vec3(1.0), 0.16), n * 1.15);
        float a = mix(0.85, 0.9 * filo, vCinta);
        a *= mix(1.0, smoothstep(0.18, 0.5, seco + (1.0 - vPos.y) * 0.45), 0.85);
        a *= 1.0 - smoothstep(0.82, 1.0, vPos.y);
        gl_FragColor = vec4(c, a * uOpaca);
        #include <colorspace_fragment>
      }`,
  })
  return new Mesh(g, m)
}

/** Salpicaduras de pintura suspendidas en el agua. */
function salpicaduras(comunes: Record<string, { value: unknown }>, escalaPunto: { value: number }) {
  const n = 64, pos = new Float32Array(n * 3), dato = new Float32Array(n * 4)
  const tintas = Object.values(TINTAS).map((t) => new Color(t))
  const r = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v) }
  for (let i = 0; i < n; i++) {
    pos.set([(r(i, 1) - 0.5) * 13, (r(i, 2) - 0.5) * 8, (r(i, 3) - 0.6) * 5], i * 3)
    const c = tintas[i % tintas.length]
    dato.set([c.r, c.g, c.b, 0.02 + r(i, 4) ** 4 * 0.12], i * 4)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('aDato', new BufferAttribute(dato, 4))
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...comunes, uPunto: escalaPunto },
    vertexShader: /* glsl */ `
      attribute vec4 aDato; uniform float uTiempo; uniform float uSube; uniform float uPunto; varying vec3 vColor; varying float vS;
      void main(){
        vec3 p = position; p.y = mod(p.y + uTiempo * 0.05 + uSube * (0.7 + aDato.w * 6.0) + 4.0, 8.0) - 4.0; p.x += 0.12 * sin(uTiempo * 0.3 + position.y * 3.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vColor = aDato.rgb; vS = position.x;
        gl_PointSize = aDato.w * uPunto / -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${RUIDO}
      varying vec3 vColor; varying float vS;
      void main(){
        vec2 q = gl_PointCoord - 0.5; float d = length(q) + (nubes(q * 7.0 + vS * 9.0) - 0.5) * 0.22;
        gl_FragColor = vec4(vColor, (1.0 - smoothstep(0.36, 0.42, d)) * (0.5 + 0.5 * smoothstep(0.1, 0.38, d)));
        #include <colorspace_fragment>
      }`,
  })
  return new Points(g, m)
}

export function crearEscena(lienzo: HTMLCanvasElement, pose: () => Pose, quieto: boolean) {
  const r = new WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' })
  r.outputColorSpace = SRGBColorSpace
  const escena = new Scene(), camara = new PerspectiveCamera(34, 1, 0.1, 40)
  camara.position.z = 9

  const textura = new TextureLoader().load(piel)
  textura.wrapS = RepeatWrapping; textura.colorSpace = SRGBColorSpace; textura.minFilter = LinearFilter; textura.generateMipmaps = false

  const u = { uTiempo: { value: 0 }, uArrastre: { value: 0 }, uSpin: { value: 0 }, uOpaca: { value: 1 }, uSube: { value: 0 } }
  const punto = { value: 1 }
  const medusa = new Group()
  const capas = [campana(BackSide, textura, u), tentaculos(u), campana(DoubleSide, textura, u, true), campana(FrontSide, textura, u)]
  capas.forEach((c, i) => { c.renderOrder = i + 1; c.frustumCulled = false; medusa.add(c) })
  const gotas = salpicaduras(u, punto); gotas.frustumCulled = false
  escena.add(gotas, medusa)

  let medioAlto = 1, medioAncho = 1
  const medir = () => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false)
    camara.aspect = w / h; camara.updateProjectionMatrix()
    medioAlto = Math.tan((camara.fov * Math.PI) / 360) * 9; medioAncho = medioAlto * camara.aspect
    punto.value = (h * r.getPixelRatio()) / (2 * Math.tan((camara.fov * Math.PI) / 360))
  }
  medir()
  const observador = new ResizeObserver(medir); observador.observe(lienzo)

  const a = { ...pose() }
  let antes = performance.now(), cuadro = 0, vx = 0, vg = 0
  const pintar = (ahora: number) => {
    const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora
    const d = pose(), k = quieto ? 1 : 1 - Math.exp(-dt * 4.2)
    const x0 = a.x, g0 = a.giro
    for (const c of ['x', 'y', 'escala', 'giro', 'inclina', 'opaca'] as const) a[c] += (d[c] - a[c]) * k
    if (!quieto) {
      u.uTiempo.value += dt
      const suave = 1 - Math.exp(-dt * 5)
      vx += (((a.x - x0) * medioAncho) / Math.max(dt, 0.001) - vx) * suave
      vg += ((a.giro - g0) / Math.max(dt, 0.001) - vg) * suave
      u.uArrastre.value = Math.max(-0.7, Math.min(0.7, -vx * 0.2)); u.uSpin.value = Math.max(-1.6, Math.min(1.6, vg * 0.35))
    }
    u.uOpaca.value = a.opaca; u.uSube.value = a.giro * 0.35
    const t = u.uTiempo.value
    medusa.position.set(a.x * medioAncho, a.y * medioAlto + (quieto ? 0 : Math.sin(t * 0.8) * 0.06), 0)
    medusa.scale.setScalar(a.escala)
    medusa.rotation.set(0.2 + Math.sin(t * 0.5) * 0.04, a.giro + t * 0.12, a.inclina - vx * 0.09)
    r.render(escena, camara)
    cuadro = requestAnimationFrame(pintar)
  }
  cuadro = requestAnimationFrame(pintar)
  return () => {
    cancelAnimationFrame(cuadro); observador.disconnect(); textura.dispose()
    for (const o of [...capas, gotas]) { o.geometry.dispose(); (o.material as ShaderMaterial).dispose() }
    r.dispose()
  }
}
