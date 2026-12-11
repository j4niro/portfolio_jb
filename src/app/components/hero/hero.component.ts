import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { PROFILE } from '../../core/data/portfolio-data';
import { HeroOrbComponent } from '../hero-orb/hero-orb.component';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RevealDirective, HeroOrbComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent {
  profile = PROFILE;
  chips = [
    { label: 'PyTorch', icon: 'fa-solid fa-fire', pos: 'c1' },
    { label: 'Deep Learning', icon: 'fa-solid fa-brain', pos: 'c2' },
    { label: 'ERA5 · CMIP6', icon: 'fa-solid fa-earth-europe', pos: 'c3' },
    { label: 'FastAPI', icon: 'fa-solid fa-bolt', pos: 'c4' }
  ];
}
