import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

type Three = typeof import('three');

/**
 * One persistent WebGL scene behind the whole page: thousands of particles that
 * morph between five shapes as the visitor scrolls, telling the story of the profile:
 *
 *   0 · Globe      : climate data: particles tinted by latitude (cold poles, warm equator),
 *                    drifting like jet streams, with an arc linking Abidjan and Brest.
 *   1 · Water      : a living water surface (rivers / ocean: RIKEN, IFREMER).
 *   2 · Network    : a neural network made of particles flowing along its edges.
 *   3 · Galaxy     : a spiral "data universe".
 *   4 · Ring       : a calm orbit to close the page.
 *
 * Sections opt in with  data-scene="shape,x,scale"  (x as a fraction of half the viewport width).
 * Each frame, the section crossing the middle of the viewport sets the target shape;
 * per-shape weights ease toward it, so any shape can blend into any other.
 */
@Component({
  selector: 'app-scene-background',
  standalone: true,
  template: `<canvas #canvas class="scene" aria-hidden="true"></canvas>`,
  styles: [`
    :host { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
    .scene { width: 100%; height: 100%; opacity: 0; transition: opacity 2s ease 0.3s; }
    .scene.ready { opacity: 1; }
  `]
})
export class SceneBackgroundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private frameId = 0;
  private disposed = false;
  private cleanup: Array<() => void> = [];

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      import('three').then((THREE) => {
        if (!this.disposed) this.init(THREE);
      });
    });
  }

  private init(THREE: Three): void {
    const canvas = this.canvasRef.nativeElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = () => window.innerWidth < 860;

    let renderer: import('three').WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // No WebGL: the page still works on its plain background.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    const CAM_Z = 10;
    camera.position.set(0, 0, CAM_Z);

    const group = new THREE.Group();
    scene.add(group);

    // ------------------------------------------------------------------
    // Shape generation
    // ------------------------------------------------------------------
    const N = isMobile() ? 4200 : 7500;
    const R = 2.4; // globe radius
    const shapes = [0, 1, 2, 3, 4].map(() => new Float32Array(N * 3));
    const rand = new Float32Array(N);
    const sizes = new Float32Array(N);
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

    // 0 · Globe (Fibonacci sphere)
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const k = R * (1 + (Math.random() - 0.5) * 0.015);
      shapes[0].set([Math.cos(th) * r * k, y * k, Math.sin(th) * r * k], i * 3);
    }

    // 1 · Water surface (grid in x/z, displaced in the shader)
    const cols = Math.ceil(Math.sqrt(N * 1.9));
    const rows = Math.ceil(N / cols);
    for (let i = 0; i < N; i++) {
      const gx = i % cols;
      const gz = Math.floor(i / cols);
      const x = (gx / (cols - 1) - 0.5) * 20 + (Math.random() - 0.5) * 0.05;
      const z = (gz / (rows - 1)) * -14 + 4 + (Math.random() - 0.5) * 0.05;
      shapes[1].set([x, -1.7, z], i * 3);
    }

    // 2 · Neural network (particles on nodes and along edges)
    const layers = [5, 9, 9, 5, 2];
    const nodes: number[][] = [];
    const layerStart: number[] = [];
    layers.forEach((n, li) => {
      layerStart.push(nodes.length);
      for (let k = 0; k < n; k++) {
        nodes.push([(li - (layers.length - 1) / 2) * 2.1, (k - (n - 1) / 2) * 0.62, (Math.random() - 0.5) * 0.9]);
      }
    });
    const edges: Array<[number, number]> = [];
    for (let li = 0; li < layers.length - 1; li++) {
      for (let a = 0; a < layers[li]; a++) {
        for (let b = 0; b < layers[li + 1]; b++) {
          if (Math.random() < 0.6) edges.push([layerStart[li] + a, layerStart[li + 1] + b]);
        }
      }
    }
    for (let i = 0; i < N; i++) {
      let p: number[];
      if (Math.random() < 0.3) {
        const n = nodes[Math.floor(Math.random() * nodes.length)];
        p = [n[0] + gauss() * 0.09, n[1] + gauss() * 0.09, n[2] + gauss() * 0.09];
      } else {
        const [a, b] = edges[Math.floor(Math.random() * edges.length)];
        const t = Math.random();
        p = [0, 1, 2].map((d) => nodes[a][d] + (nodes[b][d] - nodes[a][d]) * t + gauss() * 0.012);
      }
      shapes[2].set(p, i * 3);
    }

    // 3 · Spiral galaxy
    for (let i = 0; i < N; i++) {
      const radius = Math.pow(Math.random(), 1.4) * 6.5 + 0.2;
      const branch = (i % 4) * (Math.PI / 2);
      const angle = branch + radius * 0.55 + gauss() * (0.5 / (radius * 0.4 + 0.6));
      shapes[3].set(
        [Math.cos(angle) * radius, gauss() * 0.35 * (1 - radius / 8), Math.sin(angle) * radius],
        i * 3
      );
    }

    // 4 · Ring with a small core
    for (let i = 0; i < N; i++) {
      if (Math.random() < 0.18) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.acos(2 * Math.random() - 1);
        const rr = 0.55 * Math.cbrt(Math.random());
        shapes[4].set([rr * Math.sin(v) * Math.cos(u), rr * Math.cos(v), rr * Math.sin(v) * Math.sin(u)], i * 3);
      } else {
        const a = Math.random() * Math.PI * 2;
        const rr = 2.6 + gauss() * 0.45 + (Math.random() < 0.3 ? 0.9 : 0);
        shapes[4].set([Math.cos(a) * rr, gauss() * 0.05, Math.sin(a) * rr], i * 3);
      }
    }

    for (let i = 0; i < N; i++) {
      rand[i] = Math.random();
      sizes[i] = Math.pow(Math.random(), 3) * 1.8 + 0.6;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
    geo.setAttribute('aP1', new THREE.BufferAttribute(shapes[1], 3));
    geo.setAttribute('aP2', new THREE.BufferAttribute(shapes[2], 3));
    geo.setAttribute('aP3', new THREE.BufferAttribute(shapes[3], 3));
    geo.setAttribute('aP4', new THREE.BufferAttribute(shapes[4], 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30);

    const uniforms = {
      uTime: { value: 0 },
      uW: { value: [1, 0, 0, 0, 0] },
      uRotGlobe: { value: 0 },
      uRotGalaxy: { value: 0 },
      uRotRing: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSea: { value: new THREE.Color('#7fdcc8') },
      uSeaDeep: { value: new THREE.Color('#2a6f8f') },
      uHeat: { value: new THREE.Color('#f2a65a') },
      uIvory: { value: new THREE.Color('#ece8e1') }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec3 aP1;
        attribute vec3 aP2;
        attribute vec3 aP3;
        attribute vec3 aP4;
        attribute float aRand;
        attribute float aSize;
        uniform float uTime;
        uniform float uW[5];
        uniform float uRotGlobe;
        uniform float uRotGalaxy;
        uniform float uRotRing;
        uniform vec2 uMouse;
        uniform float uPixelRatio;
        uniform vec3 uSea;
        uniform vec3 uSeaDeep;
        uniform vec3 uHeat;
        uniform vec3 uIvory;
        varying vec3 vColor;
        varying float vAlpha;

        mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
        mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }

        void main() {
          // Globe: bands drift at different speeds, like jet streams.
          float lat = position.y / ${R.toFixed(2)};
          float wind = uTime * 0.04 * (0.6 + sin(lat * 6.0));
          vec3 pGlobe = rotY(uRotGlobe + wind) * position;

          // Water: layered travelling waves.
          float wave = sin(aP1.x * 0.55 + uTime * 0.8) * 0.32
                     + cos(aP1.z * 0.75 + uTime * 0.55) * 0.26
                     + sin((aP1.x + aP1.z) * 1.7 + uTime * 1.3) * 0.07;
          vec3 pWater = aP1 + vec3(0.0, wave, 0.0);

          // Network: gentle sway and a pulse travelling along the layers.
          vec3 pNet = rotY(sin(uTime * 0.25) * 0.45) * aP2;
          float pulse = smoothstep(0.75, 1.0, sin(aP2.x * 1.4 - uTime * 2.2));

          vec3 pGal = rotX(0.55) * (rotY(uRotGalaxy) * aP3);
          vec3 pRing = rotX(1.15) * (rotY(uRotRing) * aP4);

          vec3 p = pGlobe * uW[0] + pWater * uW[1] + pNet * uW[2] + pGal * uW[3] + pRing * uW[4];

          // Subtle per-particle shimmer
          p += 0.02 * vec3(sin(uTime + aRand * 40.0), cos(uTime * 1.3 + aRand * 30.0), 0.0);

          vec4 world = modelMatrix * vec4(p, 1.0);

          // Pointer pushes particles away (world XY near the z = 0 plane).
          vec2 d = world.xy - uMouse;
          float dist = length(d);
          world.xy += normalize(d + 1e-5) * smoothstep(1.4, 0.0, dist) * 0.45;

          vec4 mv = viewMatrix * world;
          gl_Position = projectionMatrix * mv;

          // Colours per shape, blended with the same weights.
          float temp = 1.0 - abs(lat);
          vec3 cGlobe = mix(uSeaDeep, uSea, smoothstep(0.0, 0.55, temp));
          cGlobe = mix(cGlobe, uHeat, smoothstep(0.62, 1.0, temp) * 0.9);
          vec3 cWater = mix(uSeaDeep, uSea, clamp(wave * 1.4 + 0.5, 0.0, 1.0));
          cWater = mix(cWater, uIvory, step(0.985, aRand));
          vec3 cNet = mix(uIvory * 0.75, uSea, pulse);
          vec3 cGal = mix(uSea, uIvory, aRand);
          cGal = mix(cGal, uHeat, step(0.93, aRand));
          vec3 cRing = mix(uIvory * 0.8, uSea, aRand * 0.6);
          vColor = cGlobe * uW[0] + cWater * uW[1] + cNet * uW[2] + cGal * uW[3] + cRing * uW[4];

          float twinkle = 0.6 + 0.4 * sin(uTime * 1.7 + aRand * 60.0);
          vAlpha = twinkle * (0.55 + pulse * 0.45 * uW[2]);
          // Water fades into the distance
          vAlpha *= mix(1.0, smoothstep(-16.0, -2.0, mv.z * 1.0 + 6.0), uW[1]);

          gl_PointSize = aSize * (28.0 + pulse * 14.0 * uW[2]) * uPixelRatio / -mv.z;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(vColor, a * vAlpha * 0.85);
        }`
    });

    const points = new THREE.Points(geo, mat);
    group.add(points);

    // ------------------------------------------------------------------
    // Abidjan → Brest arc on the globe (both cities sit near 4° W)
    // ------------------------------------------------------------------
    const toVec = (latDeg: number, lonDeg: number, radius: number) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180;
      return new THREE.Vector3(Math.cos(lat) * Math.sin(lon) * radius, Math.sin(lat) * radius, Math.cos(lat) * Math.cos(lon) * radius);
    };
    const abidjan = toVec(5.36, -4.01, 1);
    const brest = toVec(48.39, -4.49, 1);
    const arcPts: import('three').Vector3[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const v = abidjan.clone().lerp(brest, t).normalize();
      arcPts.push(v.multiplyScalar(R * (1.01 + Math.sin(Math.PI * t) * 0.22)));
    }
    const arcGroup = new THREE.Group();
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
    const arcMat = new THREE.LineBasicMaterial({ color: '#f2a65a', transparent: true, opacity: 0, depthWrite: false });
    arcGroup.add(new THREE.Line(arcGeo, arcMat));

    const cityGeo = new THREE.BufferGeometry().setFromPoints([abidjan.clone().multiplyScalar(R * 1.01), brest.clone().multiplyScalar(R * 1.01)]);
    const cityMat = new THREE.PointsMaterial({ color: '#ece8e1', size: 0.13, transparent: true, opacity: 0, depthWrite: false });
    arcGroup.add(new THREE.Points(cityGeo, cityMat));

    const travelGeo = new THREE.BufferGeometry().setFromPoints([arcPts[0].clone()]);
    const travelMat = new THREE.PointsMaterial({ color: '#f2a65a', size: 0.16, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    arcGroup.add(new THREE.Points(travelGeo, travelMat));
    group.add(arcGroup);

    // ------------------------------------------------------------------
    // Scroll → shape mapping
    // ------------------------------------------------------------------
    let sections: Array<{ el: HTMLElement; shape: number; x: number; scale: number }> = [];
    const collect = () => {
      sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]')).map((el) => {
        const [shape, x, scale] = (el.dataset['scene'] ?? '0,0,1').split(',').map(Number);
        return { el, shape: shape || 0, x: x || 0, scale: scale || 1 };
      });
    };
    collect();

    const target = { shape: 0, x: 0.45, scale: 1 };
    const readSection = () => {
      if (!sections.length) collect();
      const mid = window.innerHeight * 0.5;
      for (const s of sections) {
        const r = s.el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          target.shape = s.shape;
          target.x = s.x;
          target.scale = s.scale;
          return;
        }
      }
    };

    // ------------------------------------------------------------------
    // Interaction
    // ------------------------------------------------------------------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, wx: 99, wy: 99 };
    const halfHeight = () => Math.tan((camera.fov * Math.PI) / 360) * CAM_Z;
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      const hh = halfHeight();
      pointer.wx = pointer.tx * hh * camera.aspect;
      pointer.wy = pointer.ty * hh;
    };
    const onLeave = () => { pointer.wx = 99; pointer.wy = 99; };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      collect();
      if (reducedMotion) render();
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    // ------------------------------------------------------------------
    // Loop
    // ------------------------------------------------------------------
    const clock = new THREE.Clock();
    const weights = [1, 0, 0, 0, 0];
    let rotGalaxy = 0;
    let rotRing = 0;
    let travel = 0;
    let scrollV = 0;
    let lastScroll = window.scrollY;

    const render = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      readSection();

      // Ease shape weights toward the active section's shape.
      const k = 1 - Math.exp(-dt * 2.6);
      for (let i = 0; i < 5; i++) {
        weights[i] += ((i === target.shape ? 1 : 0) - weights[i]) * k;
      }
      uniforms.uW.value = weights;

      // Scroll speed adds a little spin energy.
      const sc = window.scrollY;
      scrollV += ((sc - lastScroll) * 0.002 - scrollV) * 0.1;
      lastScroll = sc;

      rotGalaxy += dt * 0.06 + scrollV * 0.3;
      rotRing += dt * 0.12 + scrollV * 0.3;
      const rotGlobe = -0.35 + Math.sin(t * 0.12) * 0.9 + pointer.x * 0.4;
      uniforms.uTime.value = t;
      uniforms.uRotGlobe.value = rotGlobe;
      uniforms.uRotGalaxy.value = rotGalaxy;
      uniforms.uRotRing.value = rotRing;

      // Position / scale of the whole object per section.
      const mobile = isMobile();
      const hw = halfHeight() * camera.aspect;
      const tx = (mobile ? 0 : target.x) * hw;
      const ts = target.scale * (mobile ? 0.72 : 1);
      group.position.x += (tx - group.position.x) * k;
      group.position.y += ((mobile ? 0.6 : 0) - group.position.y) * k;
      const s = group.scale.x + (ts - group.scale.x) * k;
      group.scale.setScalar(s);

      // Pointer parallax
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      group.rotation.x = -pointer.y * 0.12;
      group.rotation.y = pointer.x * 0.12;
      // Mouse in the group's local frame is close enough for a soft push.
      uniforms.uMouse.value.set(pointer.wx, pointer.wy);

      // Arc follows the globe's base rotation and fades with its weight.
      arcGroup.rotation.y = rotGlobe;
      const gw = Math.max(0, (weights[0] - 0.6) / 0.4);
      arcMat.opacity = gw * 0.9;
      cityMat.opacity = gw;
      travelMat.opacity = gw;
      travel = (travel + dt * 0.25) % 1;
      const ti = Math.floor(travel * (arcPts.length - 1));
      (travelGeo.attributes['position'] as import('three').BufferAttribute).setXYZ(0, arcPts[ti].x, arcPts[ti].y, arcPts[ti].z);
      travelGeo.attributes['position'].needsUpdate = true;

      renderer.render(scene, camera);
    };

    const loop = () => {
      render();
      this.frameId = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      cancelAnimationFrame(this.frameId);
      if (!document.hidden && !reducedMotion) {
        clock.getDelta();
        this.frameId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      render();
      const onScrollStatic = () => {
        readSection();
        weights.fill(0);
        weights[target.shape] = 1;
        render();
      };
      window.addEventListener('scroll', onScrollStatic, { passive: true });
      this.cleanup.push(() => window.removeEventListener('scroll', onScrollStatic));
    } else {
      this.frameId = requestAnimationFrame(loop);
    }
    requestAnimationFrame(() => canvas.classList.add('ready'));

    this.cleanup.push(() => {
      cancelAnimationFrame(this.frameId);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      [geo, arcGeo, cityGeo, travelGeo].forEach((g) => g.dispose());
      [mat, arcMat, cityMat, travelMat].forEach((m) => m.dispose());
      renderer.dispose();
    });
  }

  ngOnDestroy(): void {
    this.disposed = true;
    this.cleanup.forEach((fn) => fn());
  }
}
