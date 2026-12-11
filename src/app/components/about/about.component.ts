import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { PROFILE } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RevealDirective, TiltDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent {
  profile = PROFILE;

  highlights = [
    { label: 'Formation', value: 'IMT Atlantique · Mathematical & Computational Engineering', icon: 'fa-solid fa-graduation-cap' },
    { label: 'Recherche', value: 'Stage de fin d\'études en Data Science · 6 mois · avril 2027', icon: 'fa-solid fa-magnifying-glass-chart' },
    { label: 'Projet actuel', value: 'Prédiction des débits de rivières · IMT Atlantique / RIKEN', icon: 'fa-solid fa-water' },
    { label: 'Localisation', value: PROFILE.location + ' · ' + PROFILE.drivingLicense, icon: 'fa-solid fa-location-dot' }
  ];
}
