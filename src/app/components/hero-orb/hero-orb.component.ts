import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

type Three = typeof import('three');

/**
 * Interactive 3D "neural orb" for the hero: a noise-displaced glowing core,
 * a wireframe icosahedron shell with glowing vertices and two orbit rings.
 * Drag (mouse or touch) to spin it; it reacts to hover and keeps inertia.
 */
@Component({
  selector: 'app-hero-orb',
  standalone: true,
  template: `
    <div class="orb-wrap" #wrap>
      <canvas #canvas class="orb-canvas" aria-label="Sphère 3D interactive : faites-la tourner" role="img"></canvas>
      <span class="orb-hint"><i class="fa-solid fa-hand-pointer"></i> Faites-moi tourner</span>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; }
    .orb-wrap { position: relative; width: 100%; aspect-ratio: 1; cursor: grab; touch-action: pan-y; }
    .orb-wrap:active { cursor: grabbing; }
    .orb-canvas { width: 100%; height: 100%; display: block; opacity: 0; transform: scale(0.85); transition: opacity 1.2s ease, transform 1.4s cubic-bezier(.2,.7,.3,1); }
    .orb-canvas.ready { opacity: 1; transform: scale(1); }
    .orb-hint {
      position: absolute; left: 50%; bottom: 4%; transform: translateX(-50%);
      font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase;
      color: var(--text-muted); white-space: nowrap; pointer-events: none;
      transition: opacity 0.5s ease;
    }
    .orb-wrap.touched .orb-hint { opacity: 0; }
  `]
})
export class HeroOrbComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('wrap', { static: true }) wrapRef!: ElementRef<HTMLDivElement>;

  private frameId = 0;
  private disposed = false;
  private cleanup: Array<() => void> = [];

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      import('three').then((THREE) => {
        if (!this.disposed) {
          this.init(THREE);
        }
      });
    });
  }

  private init(THREE: Three): void {
    const canvas = this.canvasRef.nativeElement;
    const wrap = this.wrapRef.nativeElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: import('three').WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const root = new THREE.Group();
    scene.add(root);

    // ---- Core: noise-displaced sphere with fresnel glow -----------------
    const coreMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.25 },
        uColorA: { value: new THREE.Color('#6d28d9') },
        uColorB: { value: new THREE.Color('#2dd9c2') }
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uEnergy;
        varying vec3 vNormal;
        varying vec3 vView;
        varying float vNoise;
        // Cheap 3D value noise
        float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float noise(vec3 p) {
          vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        void main() {
          float n = noise(normal * 2.2 + uTime * 0.6) * 0.6 + noise(normal * 4.5 - uTime * 0.4) * 0.4;
          vNoise = n;
          vec3 displaced = position + normal * (n - 0.5) * uEnergy;
          vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec3 vNormal;
        varying vec3 vView;
        varying float vNoise;
        void main() {
          float fresnel = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
          vec3 col = mix(uColorA, uColorB, smoothstep(0.25, 0.85, vNoise));
          col += fresnel * vec3(0.75, 0.6, 1.0);
          gl_FragColor = vec4(col, 0.55 + fresnel * 0.45);
        }`
    });
    const coreGeo = new THREE.IcosahedronGeometry(1.25, 48);
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);

    // ---- Shell: wireframe icosahedron + glowing vertices ----------------
    const shellBase = new THREE.IcosahedronGeometry(2.05, 1);
    const edgesGeo = new THREE.EdgesGeometry(shellBase);
    const edgesMat = new THREE.LineBasicMaterial({ color: '#a78bfa', transparent: true, opacity: 0.35 });
    const shell = new THREE.LineSegments(edgesGeo, edgesMat);
    root.add(shell);

    const vertsMat = new THREE.PointsMaterial({ color: '#2dd9c2', size: 0.09, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const verts = new THREE.Points(shellBase, vertsMat);
    root.add(verts);

    // ---- Orbit rings with satellites ------------------------------------
    const rings: Array<{ pivot: import('three').Group; speed: number }> = [];
    const ringGeo = new THREE.TorusGeometry(2.75, 0.008, 8, 160);
    const satGeo = new THREE.SphereGeometry(0.07, 16, 16);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#8b5cf6', transparent: true, opacity: 0.45 });
    const satMat = new THREE.MeshBasicMaterial({ color: '#e9d5ff' });
    [
      { rx: 1.2, rz: 0.3, speed: 0.6 },
      { rx: -0.5, rz: -0.9, speed: -0.4 }
    ].forEach((cfg) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(cfg.rx, 0, cfg.rz);
      pivot.add(new THREE.Mesh(ringGeo, ringMat));
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.x = 2.75;
      const spinner = new THREE.Group();
      spinner.add(sat);
      pivot.add(spinner);
      root.add(pivot);
      rings.push({ pivot: spinner, speed: cfg.speed });
    });

    // ---- Interaction: drag with inertia + hover energy ------------------
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0.004;
    let hover = false;
    const tilt = { x: 0, y: 0 };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      wrap.classList.add('touched');
      wrap.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      tilt.x = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
      tilt.y = ((e.clientX - rect.left) / rect.width - 0.5) * 0.4;
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.004;
      velX = (e.clientY - lastY) * 0.004;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onEnter = () => { hover = true; };
    const onLeave = () => { hover = false; tilt.x = 0; tilt.y = 0; };
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);

    const resize = () => {
      const size = wrap.clientWidth;
      if (!size) return;
      renderer.setSize(size, size, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    // Only animate while visible on screen.
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      cancelAnimationFrame(this.frameId);
      if (onScreen && !reducedMotion) this.frameId = requestAnimationFrame(render);
    });
    io.observe(wrap);

    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      if (!dragging) {
        velY += (0.004 - velY) * 0.02;
        velX *= 0.95;
      }
      root.rotation.y += velY;
      root.rotation.x += velX;
      root.rotation.x += (tilt.x - root.rotation.x) * 0.02;
      scene.rotation.y += (tilt.y - scene.rotation.y) * 0.05;

      const targetEnergy = hover || dragging ? 0.7 : 0.28;
      coreMat.uniforms['uEnergy'].value += (targetEnergy - coreMat.uniforms['uEnergy'].value) * 0.05;
      coreMat.uniforms['uTime'].value = t;
      shell.rotation.y = -t * 0.12;
      verts.rotation.y = shell.rotation.y;
      edgesMat.opacity = 0.25 + 0.12 * Math.sin(t * 2);
      rings.forEach((r) => (r.pivot.rotation.z = t * r.speed));
      core.scale.setScalar(1 + Math.sin(t * 1.6) * 0.025);

      renderer.render(scene, camera);
      if (onScreen) this.frameId = requestAnimationFrame(render);
    };

    if (reducedMotion) {
      renderer.render(scene, camera);
    }
    requestAnimationFrame(() => canvas.classList.add('ready'));

    this.cleanup.push(() => {
      cancelAnimationFrame(this.frameId);
      io.disconnect();
      ro.disconnect();
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerup', onUp);
      wrap.removeEventListener('pointercancel', onUp);
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      [coreGeo, shellBase, edgesGeo, ringGeo, satGeo].forEach((g) => g.dispose());
      [coreMat, edgesMat, vertsMat, ringMat, satMat].forEach((m) => m.dispose());
      renderer.dispose();
    });
  }

  ngOnDestroy(): void {
    this.disposed = true;
    this.cleanup.forEach((fn) => fn());
  }
}
