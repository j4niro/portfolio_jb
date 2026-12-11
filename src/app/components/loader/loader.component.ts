import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Intro screen: a 0 → 100 counter with the name, then a curtain lift.
 * Removes `is-loading` from <body>, which releases the hero animations.
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader" [class.done]="done" *ngIf="!gone" aria-hidden="true">
      <div class="loader-top mono">
        <span>Junior Bini · Portfolio</span>
        <span>Brest · 48.39° N</span>
      </div>
      <p class="loader-word">
        <span class="lw">Données</span>
        <span class="lw serif">→ modèles</span>
        <span class="lw">→ impact</span>
      </p>
      <div class="loader-bottom">
        <span class="loader-count">{{ count }}</span>
        <span class="loader-bar"><span [style.transform]="'scaleX(' + count / 100 + ')'"></span></span>
      </div>
    </div>
  `,
  styles: [`
    .loader {
      position: fixed; inset: 0; z-index: 1000;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: clamp(20px, 4vw, 56px);
      background: var(--ink);
      clip-path: inset(0 0 0 0);
      transition: clip-path 1.1s var(--ease-in-out);
    }
    .loader.done { clip-path: inset(0 0 100% 0); }
    .loader-top { display: flex; justify-content: space-between; color: var(--muted); }
    .loader-word {
      display: flex; flex-wrap: wrap; gap: 0 0.3em;
      font-size: clamp(2rem, 6vw, 5rem); font-weight: 500; letter-spacing: -0.04em; line-height: 1;
    }
    .lw { opacity: 0; translate: 0 30px; animation: lw 0.9s var(--ease) forwards; }
    .lw:nth-child(2) { animation-delay: 0.25s; color: var(--sea); font-size: 1.08em; }
    .lw:nth-child(3) { animation-delay: 0.5s; }
    @keyframes lw { to { opacity: 1; translate: 0 0; } }
    .loader-bottom { display: flex; align-items: flex-end; gap: 24px; }
    .loader-count {
      font-size: clamp(4rem, 14vw, 11rem); font-weight: 500; letter-spacing: -0.06em; line-height: 0.8;
      font-variant-numeric: tabular-nums; min-width: 2.2ch;
    }
    .loader-bar { flex: 1; height: 1px; background: var(--line); margin-bottom: 0.6em; }
    .loader-bar span { display: block; height: 100%; background: var(--ivory); transform-origin: left; }
  `]
})
export class LoaderComponent implements OnInit, OnDestroy {
  count = 0;
  done = false;
  gone = false;
  private timer?: ReturnType<typeof setInterval>;

  constructor(private zone: NgZone) {}

  ngOnInit(): void {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.finish(0);
      return;
    }
    const start = performance.now();
    const duration = 1700;
    this.timer = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / duration);
      // Ease-out so the counter slows down near 100.
      this.count = Math.round((1 - Math.pow(1 - t, 3)) * 100);
      if (t >= 1) {
        clearInterval(this.timer);
        this.finish(200);
      }
    }, 30);
  }

  private finish(delay: number): void {
    setTimeout(() => {
      this.done = true;
      document.body.classList.remove('is-loading');
      setTimeout(() => (this.gone = true), 1200);
    }, delay);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
    document.body.classList.remove('is-loading');
  }
}
