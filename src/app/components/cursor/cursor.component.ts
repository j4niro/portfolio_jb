import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

/**
 * Custom cursor: a precise dot plus a trailing ring that grows over interactive
 * elements and can show a label (set `data-cursor="Voir"` on any element).
 * Only on devices with a fine pointer.
 */
@Component({
  selector: 'app-cursor',
  standalone: true,
  template: `
    <div class="c-ring" #ring><span class="c-label" #label></span></div>
    <div class="c-dot" #dot></div>
  `,
  styles: [`
    :host { position: fixed; inset: 0; pointer-events: none; z-index: 950; }
    .c-dot, .c-ring { position: fixed; top: 0; left: 0; border-radius: 50%; opacity: 0; transition: opacity 0.3s ease; }
    .c-dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--ivory); mix-blend-mode: difference; }
    .c-ring {
      width: 38px; height: 38px; margin: -19px 0 0 -19px;
      border: 1px solid rgba(236, 232, 225, 0.45);
      display: grid; place-items: center;
      transition: opacity 0.3s ease, width 0.45s var(--ease), height 0.45s var(--ease), margin 0.45s var(--ease),
                  background 0.45s var(--ease), border-color 0.45s var(--ease);
    }
    .c-label { font-family: var(--mono); font-size: 0.65rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink); opacity: 0; transition: opacity 0.3s ease; }
    :host(.on) .c-dot, :host(.on) .c-ring { opacity: 1; }
    :host(.hover) .c-ring { width: 64px; height: 64px; margin: -32px 0 0 -32px; border-color: var(--sea); background: rgba(127, 220, 200, 0.08); }
    :host(.labelled) .c-ring { width: 86px; height: 86px; margin: -43px 0 0 -43px; background: var(--ivory); border-color: var(--ivory); }
    :host(.labelled) .c-label { opacity: 1; }
    :host(.labelled) .c-dot { opacity: 0; }
    :host(.down) .c-ring { width: 26px; height: 26px; margin: -13px 0 0 -13px; }
  `]
})
export class CursorComponent implements AfterViewInit, OnDestroy {
  @ViewChild('dot', { static: true }) dot!: ElementRef<HTMLElement>;
  @ViewChild('ring', { static: true }) ring!: ElementRef<HTMLElement>;
  @ViewChild('label', { static: true }) label!: ElementRef<HTMLElement>;

  private frame = 0;
  private cleanup: Array<() => void> = [];

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) {
      this.host.nativeElement.style.display = 'none';
      return;
    }
    document.documentElement.classList.add('has-cursor');
    const host = this.host.nativeElement;
    const pos = { x: -100, y: -100, rx: -100, ry: -100 };

    this.zone.runOutsideAngular(() => {
      const move = (e: PointerEvent) => {
        pos.x = e.clientX;
        pos.y = e.clientY;
        host.classList.add('on');
        const target = (e.target as HTMLElement).closest<HTMLElement>('a, button, [data-cursor], input, textarea, label');
        const text = target?.closest<HTMLElement>('[data-cursor]')?.dataset['cursor'] ?? '';
        const isField = !!target && /INPUT|TEXTAREA/.test(target.tagName);
        host.classList.toggle('hover', !!target && !isField);
        host.classList.toggle('labelled', !!text);
        this.label.nativeElement.textContent = text;
      };
      const leave = () => host.classList.remove('on');
      const down = () => host.classList.add('down');
      const up = () => host.classList.remove('down');

      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', leave);
      window.addEventListener('pointerdown', down);
      window.addEventListener('pointerup', up);

      const tick = () => {
        pos.rx += (pos.x - pos.rx) * 0.18;
        pos.ry += (pos.y - pos.ry) * 0.18;
        this.dot.nativeElement.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        this.ring.nativeElement.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0)`;
        this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);

      this.cleanup.push(() => {
        window.removeEventListener('pointermove', move);
        document.removeEventListener('pointerleave', leave);
        window.removeEventListener('pointerdown', down);
        window.removeEventListener('pointerup', up);
      });
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.cleanup.forEach((fn) => fn());
    document.documentElement.classList.remove('has-cursor');
  }
}
