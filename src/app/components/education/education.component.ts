import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { SplitTextDirective } from '../../core/directives/split-text.directive';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { ACHIEVEMENTS, CERTIFICATIONS, EDUCATION } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [CommonModule, RevealDirective, SplitTextDirective, TiltDirective],
  templateUrl: './education.component.html',
  styleUrl: './education.component.scss'
})
export class EducationComponent {
  education = EDUCATION;
  achievements = ACHIEVEMENTS;
  certifications = CERTIFICATIONS;
}
