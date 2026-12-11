import { Directive, ElementRef, HostListener, Input, NgZone, OnInit } from '@angular/core';

/**
 * Gives a card a 3D perspective tilt that follows the pointer, plus a moving
 * light reflection (driven by the --mx / --my CSS variables, see `.tilt` in styles.scss).
 * Disabled on touch devices and when the user prefers reduced motion.
 */
@Directive({
  selector: '[appTilt]',
  standalone: true
})
export class TiltDirective implements OnInit {
  @Input() tiltMax = 7;

  private enabled = false;
  private frame = 0;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit(): void {
    this.enabled =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.el.nativeElement.classList.add('tilt');
  }

  @HostListener('pointermove', ['$event'])
  onMove(e: PointerEvent): void {
    if (!this.enabled) return;
    const host = this.el.nativeElement;
    cancelAnimationFrame(this.frame);
    this.zone.runOutsideAngular(() => {
      this.frame = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        host.style.setProperty('--mx', `${px * 100}%`);
        host.style.setProperty('--my', `${py * 100}%`);
        host.style.setProperty('--rx', `${(0.5 - py) * this.tiltMax}deg`);
        host.style.setProperty('--ry', `${(px - 0.5) * this.tiltMax}deg`);
        host.classList.add('tilt-active');
      });
    });
  }

  @HostListener('pointerleave')
  onLeave(): void {
    if (!this.enabled) return;
    cancelAnimationFrame(this.frame);
    const host = this.el.nativeElement;
    host.style.setProperty('--rx', '0deg');
    host.style.setProperty('--ry', '0deg');
    host.classList.remove('tilt-active');
  }
}
