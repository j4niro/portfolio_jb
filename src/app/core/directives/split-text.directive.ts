import { AfterViewInit, Directive, ElementRef, Input, OnDestroy } from '@angular/core';

/**
 * Splits an element's text into words wrapped in masks, then slides each word up
 * (staggered) when the element enters the viewport. Child elements such as
 * <span class="serif"> are preserved: their text is split in place.
 * Only use it on static text (no bindings that change after first render).
 */
@Directive({
  selector: '[appSplit]',
  standalone: true
})
export class SplitTextDirective implements AfterViewInit, OnDestroy {
  /** Extra delay (ms) before the first word starts. */
  @Input() splitDelay = 0;
  /** Play immediately instead of waiting for the viewport (e.g. hero after loader). */
  @Input() splitImmediate = false;

  private observer?: IntersectionObserver;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const host = this.el.nativeElement;
    host.classList.add('split');
    host.style.setProperty('--d', `${this.splitDelay}ms`);

    let index = 0;
    const walk = (node: Node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent ?? '';
          if (!text.trim()) return;
          const frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            const mask = document.createElement('span');
            mask.className = 'split-w';
            const inner = document.createElement('span');
            inner.className = 'split-i';
            inner.style.setProperty('--i', String(index++));
            inner.textContent = part;
            mask.appendChild(inner);
            frag.appendChild(mask);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && (child as Element).tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(host);

    if (this.splitImmediate) {
      requestAnimationFrame(() => host.classList.add('is-in'));
      return;
    }

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          host.classList.add('is-in');
          this.observer?.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    this.observer.observe(host);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
