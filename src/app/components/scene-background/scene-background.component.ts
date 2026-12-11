import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

type Three = typeof import('three');

/**
 * Fixed full-screen WebGL scene rendered behind the page:
 * a drifting particle "data universe" plus a neural-network-like constellation.
 * The camera dollies and rotates with scroll, and follows the pointer with parallax.
 * three.js is imported lazily so it never blocks the first paint.
 */
@Component({
  selector: 'app-scene-background',
  standalone: true,
  template: `<canvas #canvas class="scene-canvas" aria-hidden="true"></canvas><div class="scene-vignette"></div>`,
  styles: [`
    :host { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
    .scene-canvas { width: 100%; height: 100%; display: block; opacity: 0; transition: opacity 1.6s ease; }
    .scene-canvas.ready { opacity: 1; }
    .scene-vignette {
      position: absolute; inset: 0;
      background:
        radial-gradient(ellipse at 50% 40%, transparent 0%, rgba(6, 6, 10, 0.35) 60%, rgba(6, 6, 10, 0.85) 100%);
    }
  `]
})
export class SceneBackgroundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private frameId = 0;
  private disposed = false;
  private cleanup: Array<() => void> = [];

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    // Run outside Angular so the render loop never triggers change detection.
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
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 768;

    let renderer: import('three').WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
    } catch {
      return; // WebGL unavailable: the CSS background stays.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06060a, 0.035);
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    const violet = new THREE.Color('#8b5cf6');
    const teal = new THREE.Color('#2dd9c2');
    const pink = new THREE.Color('#e879f9');

    // ---- Particle field -------------------------------------------------
    const count = isSmall ? 1400 : 3200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      // Spiral-galaxy-like distribution with vertical thickness.
      const radius = Math.pow(Math.random(), 0.7) * 22 + 1.5;
      const branch = (i % 3) * ((Math.PI * 2) / 3);
      const spin = radius * 0.28;
      const spread = 1.6 * Math.pow(Math.random(), 2);
      const angle = branch + spin + (Math.random() - 0.5) * spread;
      positions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 1.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * (6 - radius * 0.12) * Math.random();
      positions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 1.5;

      tmp.copy(violet).lerp(radius < 9 ? pink : teal, Math.min(1, radius / 22 + Math.random() * 0.3));
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      sizes[i] = Math.random() * 1.6 + 0.4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const pMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() }
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vTwinkle = 0.55 + 0.45 * sin(uTime * 1.5 + position.x * 3.1 + position.z * 1.7);
          gl_PointSize = aSize * 34.0 * uPixelRatio / -mv.z;
          vColor = color;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vColor, a * a * vTwinkle * 0.9);
        }`
    });
    const galaxy = new THREE.Points(pGeo, pMat);
    galaxy.rotation.x = 0.35;
    scene.add(galaxy);

    // ---- Neural constellation ------------------------------------------
    const network = new THREE.Group();
    const layers = [5, 8, 8, 5];
    const nodes: import('three').Vector3[] = [];
    layers.forEach((n, li) => {
      for (let k = 0; k < n; k++) {
        const y = (k - (n - 1) / 2) * 0.9;
        const x = (li - (layers.length - 1) / 2) * 2.6;
        nodes.push(new THREE.Vector3(x, y, (Math.random() - 0.5) * 1.2));
      }
    });
    const linePos: number[] = [];
    let offset = 0;
    for (let li = 0; li < layers.length - 1; li++) {
      const next = offset + layers[li];
      for (let a = 0; a < layers[li]; a++) {
        for (let b = 0; b < layers[li + 1]; b++) {
          if (Math.random() < 0.55) {
            const p = nodes[offset + a];
            const q = nodes[next + b];
            linePos.push(p.x, p.y, p.z, q.x, q.y, q.z);
          }
        }
      }
      offset = next;
    }
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
    const lMat = new THREE.LineBasicMaterial({ color: violet, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
    network.add(new THREE.LineSegments(lGeo, lMat));

    const nGeo = new THREE.BufferGeometry().setFromPoints(nodes);
    const nMat = new THREE.PointsMaterial({ color: teal, size: 0.14, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    network.add(new THREE.Points(nGeo, nMat));
    network.position.set(isSmall ? 0 : 5, -2, -6);
    network.scale.setScalar(isSmall ? 0.6 : 0.9);
    scene.add(network);

    // ---- Interaction ----------------------------------------------------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scroll = 0;
    let scrollTarget = 0;

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollTarget = max > 0 ? window.scrollY / max : 0;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      if (reducedMotion) renderer.render(scene, camera);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();

    const clock = new THREE.Clock();
    const render = () => {
      const t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      scroll += (scrollTarget - scroll) * 0.06;

      pMat.uniforms['uTime'].value = t;
      galaxy.rotation.y = t * 0.025 + scroll * Math.PI * 1.2;
      network.rotation.y = Math.sin(t * 0.2) * 0.4 + scroll * 2;
      network.rotation.x = Math.cos(t * 0.15) * 0.15;
      lMat.opacity = 0.08 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.3));

      // Scroll flies the camera through the galaxy.
      camera.position.x = pointer.x * 1.2;
      camera.position.y = -pointer.y * 0.8 + 1 - scroll * 3;
      camera.position.z = 14 - scroll * 9;
      camera.lookAt(0, -scroll * 2, 0);

      renderer.render(scene, camera);
      this.frameId = requestAnimationFrame(render);
    };

    const onVisibility = () => {
      cancelAnimationFrame(this.frameId);
      if (!document.hidden && !reducedMotion) {
        this.frameId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      this.frameId = requestAnimationFrame(render);
    }
    requestAnimationFrame(() => canvas.classList.add('ready'));

    this.cleanup.push(() => {
      cancelAnimationFrame(this.frameId);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      pGeo.dispose(); pMat.dispose(); lGeo.dispose(); lMat.dispose(); nGeo.dispose(); nMat.dispose();
      renderer.dispose();
    });
  }

  ngOnDestroy(): void {
    this.disposed = true;
    this.cleanup.forEach((fn) => fn());
  }
}
