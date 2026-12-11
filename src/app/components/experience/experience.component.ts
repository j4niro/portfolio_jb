import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { SplitTextDirective } from '../../core/directives/split-text.directive';
import { EXPERIENCES } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [CommonModule, RevealDirective, SplitTextDirective],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.scss'
})
export class ExperienceComponent {
  experiences = EXPERIENCES;
  open = 0;

  toggle(i: number): void {
    this.open = this.open === i ? -1 : i;
  }
}
