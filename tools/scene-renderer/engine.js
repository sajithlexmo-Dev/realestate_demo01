// Accumulation renderer: every output frame is the average of many jittered
// renders, which gives soft sun shadows, sky ambient occlusion, clean
// anti-aliasing and motion blur without a path tracer.
import * as THREE from "three";

export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const halton = (i, b) => {
  let f = 1, r = 0;
  while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); }
  return r;
};

const quadVS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

export class Engine {
  constructor(canvas, w, h) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true, powerPreference: "high-performance" }));
    r.toneMapping = THREE.NoToneMapping;
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quad);
    this.quadCam = new THREE.Camera();
    this.add = new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, k: { value: 1 } },
      vertexShader: quadVS,
      fragmentShader: `uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(12.))*k,1.); }`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false,
    });
    this.out = new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, exposure: { value: 1 }, glow: { value: new THREE.Vector4(0, 0, 0, 0) } },
      vertexShader: quadVS,
      fragmentShader: `uniform sampler2D t; uniform float exposure; uniform vec4 glow; varying vec2 vUv;
        vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
        void main(){ vec3 c=texture2D(t,vUv).rgb*exposure;
          c+=glow.rgb*pow(max(0.,1.-distance(vUv,vec2(0.,1.))/1.1),2.)*glow.a;
          c=aces(c); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }`,
      depthTest: false, depthWrite: false,
    });
    this.resize(w, h);
  }
  resize(w, h) {
    if (this.w === w && this.h === h) return;
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(w, h, false);
    this.rt?.dispose(); this.acc?.dispose();
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.acc = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false });
  }
  // world: { scene, sun, sky, sunDir, sunSize, focus, radius, exposure, glow, update(t, sub) }
  render(world, camera, samples, pose) {
    const { renderer: r } = this;
    r.setRenderTarget(this.acc); r.setClearColor(0, 1); r.clear();
    this.add.uniforms.k.value = 1 / samples;
    const d = new THREE.Vector3();
    for (let i = 0; i < samples; i++) {
      const a = halton(i + 1, 2), b = halton(i + 1, 3), c = halton(i + 1, 5), e = halton(i + 1, 7), f = halton(i + 1, 11);
      world.seed.value = i;
      pose?.((i + 0.5) / samples - 0.5, i);
      camera.aspect = this.w / this.h;
      camera.setViewOffset(this.w, this.h, a - 0.5, b - 0.5, this.w, this.h);
      d.set(c - 0.5, e - 0.5, f - 0.5).multiplyScalar(world.sunSize ?? 0.05).add(world.sunDir).normalize();
      this.aim(world.sun, world, d);
      const z = 0.06 + 0.94 * c, ph = e * Math.PI * 2, s = Math.sqrt(1 - z * z);
      this.aim(world.sky, world, d.set(s * Math.cos(ph), z, s * Math.sin(ph)));
      r.setRenderTarget(this.rt); r.clear(); r.render(world.scene, camera);
      this.quad.material = this.add; this.add.uniforms.t.value = this.rt.texture;
      r.autoClear = false; r.setRenderTarget(this.acc); r.render(this.quadScene, this.quadCam); r.autoClear = true;
    }
    this.out.uniforms.t.value = this.acc.texture;
    this.out.uniforms.exposure.value = world.exposure ?? 1;
    this.out.uniforms.glow.value.set(...(world.glow ?? [0, 0, 0, 0]));
    this.quad.material = this.out; r.setRenderTarget(null); r.render(this.quadScene, this.quadCam);
  }
  aim(light, world, dir) {
    light.target.position.copy(world.focus);
    light.position.copy(world.focus).addScaledVector(dir, 420);
    light.target.updateMatrixWorld();
  }
}

export function makeWorld({ sunDir, sun = "#ffe9c8", sunI = 4, sky = "#bcd4f2", skyI = 3, bounce = 0.35, radius = 120, focus = [0, 0, 0], fog, exposure = 1, glow, skyTop = "#2f6fc4", skyLow = "#cfe3f4", clouds = 0.5, renderer }) {
  const scene = new THREE.Scene();
  const light = (color, i, size) => {
    const l = new THREE.DirectionalLight(color, i);
    l.castShadow = true;
    l.shadow.mapSize.set(size, size);
    const c = l.shadow.camera;
    c.left = c.bottom = -radius; c.right = c.top = radius; c.near = 10; c.far = 900;
    l.shadow.bias = -0.0004; l.shadow.normalBias = 0.06;
    scene.add(l, l.target);
    return l;
  };
  const w = { scene, seed: { value: 0 }, exposure, glow, focus: new THREE.Vector3(...focus), sunDir: new THREE.Vector3(...sunDir).normalize() };
  w.sun = light(sun, sunI, 4096);
  w.sky = light(sky, skyI, 2048);
  scene.add(new THREE.HemisphereLight("#dfe9f5", "#8d8a6a", bounce * 2));
  if (fog) scene.fog = new THREE.FogExp2(fog[0], fog[1]);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { a: { value: new THREE.Color(skyTop) }, b: { value: new THREE.Color(skyLow) }, s: { value: w.sunDir }, k: { value: clouds } },
      vertexShader: `varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 p; uniform vec3 a,b,s; uniform float k;
        float h(vec2 v){ return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); }
        float n(vec2 v){ vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        float fbm(vec2 v){ float r=0.,w=.5; for(int i=0;i<6;i++){ r+=w*n(v); v=v*2.07+3.1; w*=.5; } return r; }
        void main(){ vec3 d=normalize(p); float y=max(d.y,0.); vec3 c=mix(b,a,pow(smoothstep(0.,.7,y),.6));
          vec2 q=d.xz/(y+.28)*1.5; float m=fbm(q+fbm(q*1.4)); float cl=smoothstep(.5,.85,m)*k*smoothstep(0.,.12,y);
          c=mix(c,vec3(1.05,1.03,1.),cl); c+=vec3(1.,.8,.5)*pow(max(dot(d,s),0.),60.)*.6;
          if(d.y<0.) c=mix(b,vec3(.16,.2,.1),smoothstep(0.,-.1,d.y)); gl_FragColor=vec4(c,1.); }`,
    }),
  );
  dome.renderOrder = -1;
  dome.frustumCulled = false;
  const envScene = new THREE.Scene();
  envScene.add(dome);
  const pm = new THREE.PMREMGenerator(renderer);
  w.env = pm.fromScene(envScene, 0, 1, 3000).texture;
  scene.add(dome);
  return w;
}
