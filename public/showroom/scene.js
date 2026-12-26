// ฉาก: ท้องฟ้า ผิวน้ำสะท้อน รถจากรูปถ่ายจริงที่ใส่มิติความลึก และแท่นหมุน
import * as T from './three.module.min.js';

const FOV = 30, PH = 0.13;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

const SKY_FN = `
uniform sampler2D uSky; uniform float uDrift,uSkyT; // uSkyT<0 = ท้องฟ้านิ่ง
vec3 sky(vec3 d){
  float az=atan(d.x,-d.z), el=asin(clamp(abs(d.y),0.,1.));
  vec2 q=vec2((.5+az*1.7/1.7453)/.875+uDrift, 1.-clamp(el*1.85/.6545,0.004,.995));
  if(uSkyT<0.) return texture2D(uSky,q).rgb;
  // เมฆลอยตามลมและพองตัวช้า ๆ: วาดภาพเดียวกันสองจังหวะแล้วสลับกันเนียน ๆ เมฆสูงลอยเร็วกว่าเมฆที่ขอบฟ้า
  float hi=clamp((1.-q.y)*1.5,0.,1.), n=sin(q.x*23.+q.y*9.)*.5+sin(q.x*51.-q.y*31.+1.7)*.3;
  vec2 v=vec2(.004+.014*hi, .006*hi*(.6+n)); float a=fract(uSkyT), b=fract(uSkyT+.5);
  vec3 A=texture2D(uSky,q+v*(a-.5)).rgb, B=texture2D(uSky,q+v*(b-.5)).rgb;
  return mix(A,B,abs(a*2.-1.));
}`;
const RAY_VS = `varying vec3 vRay; varying vec2 vS; uniform mat4 uInv; uniform vec3 uCam;
void main(){ vec4 a=uInv*vec4(position.xy,1.,1.); vRay=a.xyz/a.w-uCam; vS=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;

const CAR_VS = `
uniform float uC[33]; uniform vec2 uS; uniform float uCb,uYaw,uDz,uRef,uEye,uEx,uD; uniform sampler2D uZ;
varying vec2 vT; varying vec2 vC; varying float vDepth;
float con(float u){ float x=clamp(u,0.,1.)*32.; int i=int(min(floor(x),31.)); float f=x-float(i); float a=0.,b=0.;
  for(int k=0;k<33;k++){ if(k==i)a=uC[k]; if(k==i+1)b=uC[k]; } return mix(a,b,f); }
void main(){
  vec2 t=vec2(uv.x,1.-uv.y); vT=t; float c=con(t.x);
  float v=mix(t.y,2.*c-t.y,uRef); vDepth=(v-c)*uS.y;
  float z=(texture2D(uZ,t).r-.55)*uDz; float ey=mix(uEye,-uEye,uRef);
  vec2 p=vec2((t.x-.5)*uS.x,(uCb-v)*uS.y);
  p=(p-vec2(uEx,ey))*(1.-z/uD)+vec2(uEx,ey);
  float s=sin(uYaw),k=cos(uYaw);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x*k+z*s,p.y,-p.x*s+z*k,1.); vC=gl_Position.xw;
}`;
const CAR_FS = `
uniform sampler2D uT; uniform float uA,uRef; uniform vec2 uW; varying vec2 vT,vC; varying float vDepth;
void main(){ float q=(vC.x/vC.y-uW.x)*uW.y; if(q<0.)discard; vec4 c=texture2D(uT,vT); float a=c.a*uA; if(a<.004)discard;
  vec3 col=c.rgb; col=mix(col,col*vec3(.965,.99,1.03),.7);
  if(uRef>.5){ col=mix(col*.9,vec3(.30,.50,.72),.10+.10*clamp(vDepth*.5,0.,1.)); a*=1.-.30*clamp(vDepth/2.2,0.,1.); }
  if(uW.y!=0.)col=mix(col,vec3(1.),exp(-q*16.)*.9);
  gl_FragColor=vec4(col,a); }`;
const SH_VS = CAR_VS.split('void main(){')[0].replace('varying float vDepth;', '') + `void main(){ vT=uv; float u=mix(uE.x-.05,uE.y+.05,uv.x); float c=con(u);
  vec2 p=vec2((u-.5)*uS.x,(uCb-c)*uS.y+mix(-.10,.26,uv.y)*uS.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.); vC=gl_Position.xw; }`;
const SH_FS = `varying vec2 vT,vC; uniform float uA; uniform vec2 uW; void main(){ if((vC.x/vC.y-uW.x)*uW.y<0.)discard; float x=smoothstep(0.,.16,vT.x)*smoothstep(1.,.84,vT.x); float y=vT.y; float g=smoothstep(.10,.34,y)*smoothstep(1.,.42,y);
  gl_FragColor=vec4(.03,.09,.17,x*g*uA); }`;

const WATER_FS = `
precision highp float; varying vec3 vRay; varying vec2 vS; uniform sampler2D uRT,uN; uniform vec3 uCam; uniform float uTime,uStill; uniform vec4 uRing[4];
vec2 nn(vec2 p){ return texture2D(uN,p).rg*2.-1.; }
void main(){
  vec3 d=normalize(vRay); if(d.y>-.0004)discard;
  float t=uCam.y/-d.y; vec2 P=uCam.xz+d.xz*t; float tm=uTime;
  vec2 n=nn(P*.045+vec2(tm*.006,tm*.004))*1.1+nn(P*.13+vec2(-tm*.012,tm*.009))*.8+nn(P*.37+vec2(tm*.02,-tm*.016))*.42;
  float far=1./(1.+t*.045);
  vec2 off=n*vec2(.0042,.0125)*far;
  for(int i=0;i<4;i++){ vec4 r=uRing[i]; if(r.w<=0.)continue; vec2 v=P-r.xy; float q=length(v),f=r.z*1.9; 
    float w=sin((q-f)*7.5)*exp(-abs(q-f)*1.7)*exp(-r.z*.75)*r.w; off+=vec2(v.x/(q+.01)*.5,1.)*w*.017*far; }
  vec3 c=texture2D(uRT,clamp(vS+off,.002,.998)).rgb;
  float k=pow(1.-max(-d.y,0.),4.); vec3 deep=vec3(.055,.215,.40);
  c=mix(mix(deep,c,.70),c*.985,k);
  float sp=pow(clamp(n.x*.55+n.y*.6,0.,1.),7.)*far; c+=sp*.16;
  gl_FragColor=vec4(c,1.);
}`;

const POD_FS = `
precision highp float; varying vec3 vP; varying vec3 vN; uniform sampler2D uRT; uniform vec2 uRes; uniform float uR,uSpin,uA,uRef;
void main(){ vec3 c; float a=uA;
  if(vN.y>.5){ float r=length(vP.xz)/uR; float an=atan(vP.z,vP.x)+uSpin; 
    vec3 rf=uRef>.5?vec3(.6,.78,.94):texture2D(uRT,gl_FragCoord.xy/uRes).rgb;
    c=mix(vec3(.90,.945,.98),rf,.34); c*=mix(1.02,.93,smoothstep(.2,1.,r));
    float tick=smoothstep(.985,1.,cos(an*72.))*step(.90,r)*step(r,.945); float big=smoothstep(.992,1.,cos(an*8.))*step(.86,r)*step(r,.945);
    float aa=1.-smoothstep(.006,.016,fwidth(r)); tick*=aa; big*=aa; float ln=smoothstep(.006,0.,abs(r-.965)); c=mix(c,vec3(.10,.27,.50),max(tick*.45,big*.75)); c=mix(c,vec3(1.),ln);
  } else { float h=vP.y/${PH.toFixed(2)}+.5; c=mix(vec3(.42,.60,.80),vec3(.95,.98,1.),smoothstep(.1,.95,h)); c=mix(c,vec3(1.),smoothstep(.82,.9,h)); }
  if(uRef>.5){ c*=.86; a*=.75; }
  gl_FragColor=vec4(c,a); }`;

export async function createScene(canvas, meta, CARS, load) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = T.PCFSoftShadowMap;
  const mobile = matchMedia('(max-width:820px)').matches;
  // แยกความละเอียด: ฟ้ากับน้ำเป็นภาพนุ่ม วาดเล็กได้ ส่วนรถวาดคมเต็มจอ [รถ, ฉากหลัง] ลดได้ไม่ต่ำกว่า 1.6 รถจึงไม่แตก
  const DPR = devicePixelRatio || 1, Q = (mobile ? [[2.25, 1.25], [1.9, 1.05], [1.6, .9]] : [[2, 1.5], [1.5, 1.2], [1.25, 1]]).map(q => q.map(v => Math.min(v, DPR))); let qi = 0;
  const aniso = Math.min(8, R.capabilities.getMaxAnisotropy());
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .1, 200);
  const rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: false, samples: 4 }), bg = new T.WebGLRenderTarget(4, 4, { depthBuffer: false });

  const tex = (bmp, mip = true) => { const t = new T.Texture(bmp); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = mip ? aniso : 1; t.needsUpdate = true; return t; };
  const waveP = load('a/wave.webp'); const skyT = tex(await load(mobile ? 'a/sky-s.webp' : 'a/sky.webp'), true); skyT.wrapS = T.RepeatWrapping; skyT.anisotropy = 1;

  // ผิวคลื่น (อบเป็นรูปไว้ล่วงหน้าเพื่อไม่ให้มือถือต้องคำนวณตอนเปิดหน้า)
  const nT = tex(await waveP); nT.wrapS = nT.wrapT = T.RepeatWrapping; nT.anisotropy = 1;

  const inv = { value: new T.Matrix4() }, camU = { value: new T.Vector3() }, time = { value: 0 }, drift = { value: 0 }, skyT2 = { value: -1 }; let skyOn = false, skyClock = 0;
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const flat = { depthTest: false, depthWrite: false };
  const full = (fs, u, order) => { const m = new T.Mesh(tri, new T.ShaderMaterial({ vertexShader: RAY_VS, fragmentShader: fs, uniforms: { uInv: inv, uCam: camU, ...u }, ...flat })); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
  const sky = full(`precision highp float;varying vec3 vRay;varying vec2 vS;${SKY_FN}void main(){gl_FragColor=vec4(sky(normalize(vRay)),1.);}`, { uSky: { value: skyT }, uDrift: drift, uSkyT: skyT2 }, -100);
  sky.layers.enable(1);
  const rings = [0, 1, 2, 3].map(() => new T.Vector4(0, 0, 0, 0));
  const water = full(WATER_FS, { uRT: { value: rt.texture }, uN: { value: nT }, uTime: time, uRing: { value: rings } }, -90);
  // เลเยอร์: 0 = ฟ้าและน้ำ, 1 = เงาสะท้อน, 2 = รถและแท่นที่วาดคม
  const back = full('varying vec3 vRay;varying vec2 vS;uniform sampler2D uB;void main(){gl_FragColor=texture2D(uB,vS);}', { uB: { value: bg.texture } }, -100); back.layers.set(2);

  // แท่น
  const res = { value: new T.Vector2() }, podU = { uRT: { value: rt.texture }, uRes: res, uR: { value: 1 }, uSpin: { value: 0 }, uA: { value: 0 } };
  const podVS = `varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const podGeo = new T.CylinderGeometry(1, 1, PH, 160, 1);
  const mkPod = ref => { const m = new T.Mesh(podGeo, new T.ShaderMaterial({ vertexShader: podVS.replace('vP=position', 'vP=position'), fragmentShader: POD_FS, uniforms: { ...podU, uRT: { value: ref ? null : rt.texture }, uRef: { value: ref } }, transparent: true, side: ref ? T.BackSide : T.FrontSide, ...flat })); m.renderOrder = ref ? -40 : 40; m.layers.set(ref ? 1 : 2); scene.add(m); return m; };
  const pod = mkPod(0), podR = mkPod(1);
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 v;uniform float uA;void main(){float r=length(v);float g=exp(-pow(max(r-.70,0.)*9.,1.2))*step(.6,r);gl_FragColor=vec4(vec3(.92,.97,1.),g*.55*uA);}`, uniforms: { uA: podU.uA }, transparent: true, ...flat })); halo.renderOrder = 39; halo.layers.set(2); scene.add(halo);

  // รถหนึ่งมุมมอง = ตัวรถ + เงาสะท้อน + เงาใต้ท้อง
  const grid = new T.PlaneGeometry(1, 1, 120, 72), sgrid = new T.PlaneGeometry(1, 1, 48, 1), blank = new T.DataTexture(new Uint8Array([140, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const zcanvas = b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); return c; };
  const views = {};
  for (const car of CARS) for (const id of car.views) {
    const m = meta[id], H = car.h * m.h / m.body, W = H * m.w / m.h, i0 = Math.round(m.ends[0] * 32), i1 = Math.round(m.ends[1] * 32);
    const cb = m.c.slice(i0, i1 + 1).reduce((a, b) => a + b, 0) / (i1 - i0 + 1);
    const U = { uC: { value: m.c }, uS: { value: new T.Vector2(W, H) }, uCb: { value: cb }, uYaw: { value: 0 }, uDz: { value: car.h * .95 }, uEye: { value: 1.1 }, uEx: { value: 0 }, uD: { value: 13 }, uZ: { value: blank }, uT: { value: blank }, uA: { value: 0 }, uW: { value: new T.Vector2() } };
    const g = new T.Group(); g.visible = false; scene.add(g);
    const mk = ref => { const x = new T.Mesh(grid, new T.ShaderMaterial({ vertexShader: CAR_VS, fragmentShader: CAR_FS, uniforms: { ...U, uRef: { value: ref } }, transparent: true, side: T.DoubleSide, ...flat })); x.frustumCulled = false; x.layers.set(ref ? 1 : 2); g.add(x); return x; };
    const body = mk(0), refl = mk(1);
    const sh = new T.Mesh(sgrid, new T.ShaderMaterial({ vertexShader: SH_VS.replace('uniform float uC', 'uniform vec2 uE;uniform float uC'), fragmentShader: SH_FS, uniforms: { ...U, uRef: { value: 0 }, uE: { value: new T.Vector2(m.ends[0], m.ends[1]) } }, transparent: true, side: T.DoubleSide, ...flat })); sh.frustumCulled = false; sh.layers.set(2); g.add(sh);
    const shUA = { value: 0 }; sh.material.uniforms.uA = shUA;
    const v = views[id] = { id, car, W, H, cb, U, g, body, refl, sh, shUA, ready: false, p: null };
    v.load = () => v.p || (v.p = Promise.all([load(`a/${id}.webp`), load(`a/${id}_z.png`)]).then(([c, z]) => { U.uT.value = tex(c); const zt = tex(zcanvas(z), false); U.uZ.value = zt; v.ready = true; R.initTexture(U.uT.value); }));
    v.set = (x, y, z, a, yaw, order, sx = 1, edge = 0, side = 0) => { g.visible = a > .003 && v.ready; if (!g.visible) return; g.position.set(x, y, z); g.scale.x = sx; U.uD.value = Math.max(2, cam.position.z - z); U.uEye.value = cam.position.y - y; U.uEx.value = (cam.position.x - x) * .72 / sx; U.uW.value.set(edge, side); U.uA.value = a; shUA.value = a * .62; U.uYaw.value = yaw; body.renderOrder = order + .5; sh.renderOrder = order; refl.renderOrder = order - 60; };
    v.pt = (u, w) => [(u - .5) * W, (cb - w) * H];
  }
  // รถ 3 มิติจริง (GLB) ใช้แทนรูปของรุ่นนั้น โหลดทีหลังรูปเสมอ
  const solids = {}; let hideSolids = false;
  async function solid(car, kind, progress) {
    const d = car.d3, { loadCar } = await import('./car3d.js'); const url = canvas.ownerDocument.documentElement.dataset.root + d[kind];
    const o = await loadCar({ R, scene, skyT, url, height: car.h, base: d.base, mobile, aniso, progress }); if (!rt.depthBuffer) { rt.depthBuffer = true; rt.dispose(); }
    o.kind = kind; o.mix = 0; const old = solids[car.id]; if (old) { o.mix = 1; old.holder.visible = false; old.gone = true; scene.remove(old.holder); old.holder.traverse(m => { m.geometry?.dispose(); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) m.material?.[k]?.dispose(); m.material?.dispose?.(); }); } return solids[car.id] = o;
  }
  let vw = 1, vh = 1;
  const size = () => { vw = innerWidth; vh = canvas.clientHeight || innerHeight; const [f, b] = Q[qi]; R.setPixelRatio(f); R.setSize(vw, vh, false); for (const t of [rt, bg]) t.setSize(Math.round(vw * b), Math.round(vh * b)); res.value.set(Math.round(vw * f), Math.round(vh * f)); };
  size();
  const v3 = new T.Vector3(), lookM = new T.Matrix4();
  return {
    views, solids, solid, size, get skyMoving() { return skyOn; }, moveSky(on) { skyOn = on; }, get quality() { return qi; }, levels: Q.length, setQuality(i) { qi = i; size(); },
    ring(x, z, s = 1) { const r = rings.reduce((a, b) => (a.w === 0 ? a : b.w === 0 ? b : a.z > b.z ? a : b)); r.set(x, z, 0.001, s); },
    // cam = {x,y,dist,z} , target ndc ของจุดเล็ง
    camera(c) { if (cam.fov !== FOV) cam.fov = FOV; cam.quaternion.identity(); cam.aspect = vw / vh; cam.updateProjectionMatrix(); cam.position.set(c.x, c.y, c.z + c.dist); cam.updateMatrixWorld();
      v3.set(c.fx, c.fy, c.z).project(cam); cam.projectionMatrix.elements[8] += v3.x - c.nx; cam.projectionMatrix.elements[9] += v3.y - c.ny;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); camU.value.copy(cam.position); },
    // กล้องอิสระ (มุมภายในรถและดูรอบคัน): ตำแหน่งและจุดมองจริงในฉาก
    look(pos, tgt, fov, up = 0) { cam.fov = fov; cam.aspect = vw / vh; cam.updateProjectionMatrix(); cam.position.copy(pos); cam.lookAt(tgt); cam.updateMatrixWorld(); cam.projectionMatrix.elements[9] -= up;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); camU.value.copy(cam.position); },
    // ผสมสองมุมกล้อง: {c} = กล้องนอกรถแบบเดิม, {pos,tgt,fov,sx,sy} = กล้องในรถ
    blend(a, b, t) {
      const g = o => { if (!o.c) { lookM.lookAt(o.pos, o.tgt, cam.up); return { P: o.pos.clone(), Q: new T.Quaternion().setFromRotationMatrix(lookM), f: o.fov, x: o.sx, y: o.sy }; }
        const c = o.c, h = Math.tan(FOV * Math.PI / 360) * c.dist; return { P: new T.Vector3(c.x, c.y, c.z + c.dist), Q: new T.Quaternion(), f: FOV, x: (c.fx - c.x) / (h * vw / vh) - c.nx, y: (c.fy - c.y) / h - c.ny }; };
      const A = g(a), B = g(b); cam.position.lerpVectors(A.P, B.P, t); cam.quaternion.slerpQuaternions(A.Q, B.Q, t); cam.fov = mix(A.f, B.f, t); cam.aspect = vw / vh; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.projectionMatrix.elements[8] += mix(A.x, B.x, t); cam.projectionMatrix.elements[9] += mix(A.y, B.y, t);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse); camU.value.copy(cam.position); },
    set inside(v) { hideSolids = v; },
    project(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x * .5 + .5) * vw, (.5 - v3.y * .5) * vh]; },
    podium(a, r, spin) { pod.visible = podR.visible = halo.visible = a > .003; podU.uA.value = a; podU.uR.value = 1; podU.uSpin.value = spin; const y = mix(-PH, PH / 2, a); pod.position.y = y; pod.scale.set(r, 1, r); podR.position.y = -y; podR.scale.set(r, -1, r); halo.scale.set(r * 2.8, 1, r * 2.8); return mix(0, PH, a); },
    distFor(w) { return w / (2 * Math.tan(FOV * Math.PI / 360) * vw / vh); }, get aspect() { return vw / vh; },
    render(dt, t) { time.value = t; if (skyOn) { skyClock += dt; drift.value = skyClock * .0065; skyT2.value = skyClock / 16; } else skyT2.value = -1; for (const r of rings) if (r.w > 0) { r.z += dt; if (r.z > 7) r.w = 0; }
      const L = Object.values(solids).filter(o => o.holder.visible); R.shadowMap.needsUpdate = false; for (const o of L) { o.tick(dt); hideSolids ? o.holder.visible = false : o.mirror(true); }
      cam.layers.set(1); water.visible = false; R.setRenderTarget(rt); R.clear(); R.render(scene, cam);
      for (const o of L) { o.holder.visible = true; o.mirror(false); }
      cam.layers.set(0); water.visible = true; R.setRenderTarget(bg); R.clear(); R.render(scene, cam);
      R.shadowMap.needsUpdate = L.length > 0 && L[0].shadow();
      cam.layers.set(2); R.setRenderTarget(null); R.clear(); R.render(scene, cam); },
  };
}
