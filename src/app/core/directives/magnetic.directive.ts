import { Directive, ElementRef, HostListener, Input, OnInit } from '@angular/core';

/**
 * Pulls an element slightly toward the pointer while hovered (magnetic button).
 */
@Directive({
  selector: '[appMagnetic]',
  standalone: true
})
export class MagneticDirective implements OnInit {
  @Input() magneticStrength = 0.3;

  private enabled = false;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.enabled =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.enabled) {
      this.el.nativeElement.style.transition = 'translate 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    }
  }

  @HostListener('pointermove', ['$event'])
  onMove(e: PointerEvent): void {
    if (!this.enabled) return;
    const host = this.el.nativeElement;
    const r = host.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * this.magneticStrength;
    const y = (e.clientY - (r.top + r.height / 2)) * this.magneticStrength;
    host.style.translate = `${x}px ${y}px`;
  }

  @HostListener('pointerleave')
  onLeave(): void {
    if (!this.enabled) return;
    this.el.nativeElement.style.translate = '0 0';
  }
}
