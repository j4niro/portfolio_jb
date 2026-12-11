import { AfterViewInit, Directive, ElementRef, Input, OnDestroy } from '@angular/core';

export type RevealEffect = 'up' | 'flip' | 'zoom' | 'left' | 'right' | 'clip';

/**
 * Reveals an element in 3D when it scrolls into view.
 * Effects are defined in styles.scss (`.reveal--*`).
 */
@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input() revealDelay = 0;
  @Input() revealEffect: RevealEffect = 'up';

  private observer?: IntersectionObserver;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const element = this.el.nativeElement;
    element.classList.add('reveal', `reveal--${this.revealEffect}`);
    element.style.setProperty('--reveal-delay', `${this.revealDelay}ms`);

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            element.classList.add('is-visible');
            this.observer?.unobserve(element);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
