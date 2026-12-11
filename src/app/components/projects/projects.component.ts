import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { PROJECTS } from '../../core/data/portfolio-data';
import { ProjectItem, ProjectKind } from '../../core/models/portfolio.models';

type Filter = 'all' | ProjectKind;

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RevealDirective, TiltDirective],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent {
  readonly pageSize = 6;

  filters: Array<{ id: Filter; label: string; icon: string }> = [
    { id: 'all', label: 'Tous', icon: 'fa-solid fa-layer-group' },
    { id: 'data', label: 'Data & IA', icon: 'fa-solid fa-brain' },
    { id: 'dev', label: 'Développement', icon: 'fa-solid fa-code' }
  ];

  active: Filter = 'all';
  expanded = false;

  count(filter: Filter): number {
    return filter === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.kind === filter).length;
  }

  get filtered(): ProjectItem[] {
    return this.active === 'all' ? PROJECTS : PROJECTS.filter((p) => p.kind === this.active);
  }

  get visible(): ProjectItem[] {
    return this.expanded ? this.filtered : this.filtered.slice(0, this.pageSize);
  }

  setFilter(filter: Filter): void {
    this.active = filter;
    this.expanded = false;
  }

  icon(project: ProjectItem): string {
    const c = project.category.toLowerCase();
    if (c.includes('deep')) return 'fa-solid fa-cloud-sun-rain';
    if (c.includes('recherche · machine')) return 'fa-solid fa-water';
    if (c.includes('statist')) return 'fa-solid fa-temperature-arrow-up';
    if (c.includes('visualisation')) return 'fa-solid fa-earth-americas';
    if (project.kind === 'data') return 'fa-solid fa-brain';
    if (c.includes('modélisation')) return 'fa-solid fa-diagram-project';
    if (c.includes('devops')) return 'fa-solid fa-gauge-high';
    if (c.includes('recherche')) return 'fa-solid fa-video';
    return 'fa-solid fa-code';
  }

  trackByTitle(_: number, p: ProjectItem): string {
    return p.title;
  }
}
