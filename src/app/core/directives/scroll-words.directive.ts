import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy } from '@angular/core';

/**
 * Lights up a paragraph word by word as it scrolls through the viewport.
 */
@Directive({
  selector: '[appScrollWords]',
  standalone: true
})
export class ScrollWordsDirective implements AfterViewInit, OnDestroy {
  private words: HTMLElement[] = [];
  private frame = 0;
  private onScroll = () => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.update());
  };

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    const host = this.el.nativeElement;
    const text = host.textContent ?? '';
    host.textContent = '';
    text.trim().split(/\s+/).forEach((word, i, arr) => {
      const span = document.createElement('span');
      span.className = 'sw';
      span.textContent = word;
      host.appendChild(span);
      if (i < arr.length - 1) host.appendChild(document.createTextNode(' '));
      this.words.push(span);
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.words.forEach((w) => w.classList.add('on'));
      return;
    }

    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
      window.addEventListener('resize', this.onScroll);
    });
    this.update();
  }

  private update(): void {
    const rect = this.el.nativeElement.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the top reaches 85% of the viewport, 1 when the bottom reaches 45%.
    const start = vh * 0.85;
    const end = vh * 0.45;
    const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height)));
    const lit = Math.round(progress * this.words.length);
    this.words.forEach((w, i) => w.classList.toggle('on', i < lit));
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }
}
