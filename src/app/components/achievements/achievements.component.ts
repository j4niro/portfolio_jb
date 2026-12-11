import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { ACHIEVEMENTS } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-achievements',
  standalone: true,
  imports: [CommonModule, RevealDirective, TiltDirective],
  templateUrl: './achievements.component.html',
  styleUrl: './achievements.component.scss'
})
export class AchievementsComponent {
  achievements = ACHIEVEMENTS;
}
