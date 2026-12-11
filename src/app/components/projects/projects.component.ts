import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { SplitTextDirective } from '../../core/directives/split-text.directive';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { PROJECTS } from '../../core/data/portfolio-data';
import { ProjectItem, ProjectKind } from '../../core/models/portfolio.models';

type Filter = 'all' | ProjectKind;

/** Small generative data visual drawn for each featured project (pure SVG paths). */
interface Visual {
  kind: 'river' | 'grid' | 'gev';
  caption: string;
  lines?: Array<{ d: string; label: string; color: string }>;
  cells?: Array<{ x: number; y: number; c: string }>;
}

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RevealDirective, SplitTextDirective, TiltDirective],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent {
  featured = PROJECTS.filter((p) => p.featured);
  others = PROJECTS.filter((p) => !p.featured);
  visuals: Visual[] = [this.riverVisual(), this.gridVisual(), this.gevVisual()];

  filters: Array<{ id: Filter; label: string }> = [
    { id: 'all', label: 'Tous' },
    { id: 'data', label: 'Data & IA' },
    { id: 'dev', label: 'Développement' }
  ];
  active: Filter = 'all';
  open = -1;

  get list(): ProjectItem[] {
    return this.active === 'all' ? this.others : this.others.filter((p) => p.kind === this.active);
  }

  count(f: Filter): number {
    return f === 'all' ? this.others.length : this.others.filter((p) => p.kind === f).length;
  }

  setFilter(f: Filter): void {
    this.active = f;
    this.open = -1;
  }

  toggle(i: number): void {
    this.open = this.open === i ? -1 : i;
  }

  pad(n: number): string {
    return String(n).padStart(2, '0');
  }

  trackByTitle(_: number, p: ProjectItem): string {
    return p.title;
  }

  // --- Visuals ----------------------------------------------------------

  /** Projected river discharge to 2100 under three scenarios. */
  private riverVisual(): Visual {
    const W = 400;
    const H = 240;
    const scenario = (trend: number, seed: number) => {
      let d = '';
      for (let i = 0; i <= 80; i++) {
        const x = (i / 80) * W;
        const season = Math.sin(i * 0.9 + seed) * 14 + Math.sin(i * 0.37 + seed * 2) * 9;
        const y = H * 0.45 + season * (1 + (i / 80) * trend * 0.6) + (i / 80) * trend * 40;
        d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
      }
      return d;
    };
    return {
      kind: 'river',
      caption: 'Débit simulé · 2025 → 2100',
      lines: [
        { d: scenario(0.2, 1), label: 'SSP1-2.6', color: 'var(--sea)' },
        { d: scenario(0.9, 1.3), label: 'SSP2-4.5', color: 'var(--ivory)' },
        { d: scenario(1.8, 1.6), label: 'SSP5-8.5', color: 'var(--heat)' }
      ]
    };
  }

  /** ERA5-like temperature field on a coarse grid. */
  private gridVisual(): Visual {
    const cells: Visual['cells'] = [];
    const cols = 16;
    const rows = 9;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = 0.5 + 0.35 * Math.sin(x * 0.55 + y * 0.3) * Math.cos(y * 0.7 - x * 0.2) + (1 - Math.abs(y - 4) / 4) * 0.2;
        const t = Math.max(0, Math.min(1, v));
        const hue = 175 - t * 145; // sea → heat
        cells.push({ x, y, c: `hsla(${hue.toFixed(0)}, 65%, ${(40 + t * 20).toFixed(0)}%, ${(0.35 + t * 0.6).toFixed(2)})` });
      }
    }
    return { kind: 'grid', caption: 'Champ de température · ERA5 → U-Net', cells };
  }

  /** GEV densities shifting with CO2 concentration. */
  private gevVisual(): Visual {
    const W = 400;
    const H = 240;
    const gev = (mu: number, sigma: number, xi: number) => {
      let d = '';
      for (let i = 0; i <= 120; i++) {
        const t = 22 + (i / 120) * 22; // temperature axis 22 → 44 °C
        const z = (t - mu) / sigma;
        const base = 1 + xi * z;
        const pdf = base > 0 ? (1 / sigma) * Math.pow(base, -1 / xi - 1) * Math.exp(-Math.pow(base, -1 / xi)) : 0;
        const x = (i / 120) * W;
        const y = H - 20 - pdf * 520;
        d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
      }
      return d;
    };
    return {
      kind: 'gev',
      caption: 'Loi GEV · Tmax annuelle selon le CO₂',
      lines: [
        { d: gev(29, 1.8, -0.15), label: '1950', color: 'var(--sea)' },
        { d: gev(31.5, 2, -0.15), label: '2025', color: 'var(--ivory)' },
        { d: gev(34.5, 2.3, -0.15), label: '2100 · SSP5', color: 'var(--heat)' }
      ]
    };
  }
}
