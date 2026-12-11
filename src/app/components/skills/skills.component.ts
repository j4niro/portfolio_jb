import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { SplitTextDirective } from '../../core/directives/split-text.directive';
import { SKILLS } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule, RevealDirective, SplitTextDirective],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.scss'
})
export class SkillsComponent {
  categories = SKILLS;
  rowA = ['Python', 'PyTorch', 'Deep Learning', 'U-Net', 'Pandas', 'NumPy', 'Julia', 'LSTM', 'VAE', 'GAN'];
  rowB = ['ERA5', 'CMIP6', 'Loi GEV', 'Processus stochastiques', 'FastAPI', 'Angular', 'Docker', 'SQL', 'CI/CD'];
}
