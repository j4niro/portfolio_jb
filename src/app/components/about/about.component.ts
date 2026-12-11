import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { SplitTextDirective } from '../../core/directives/split-text.directive';
import { ScrollWordsDirective } from '../../core/directives/scroll-words.directive';
import { PROFILE } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RevealDirective, SplitTextDirective, ScrollWordsDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent {
  profile = PROFILE;

  facts = [
    { label: 'Formation', value: 'IMT Atlantique, Mathematical & Computational Engineering, parcours Image et Apprentissage' },
    { label: 'En ce moment', value: 'Prédiction des débits des rivières bretonnes à l\'horizon 2100, avec le RIKEN (Japon)' },
    { label: 'Je cherche', value: 'Un stage de fin d\'études en Data Science · 6 mois · dès avril 2027' },
    { label: 'Basé à', value: 'Brest, France · mobile · ' + PROFILE.drivingLicense },
    { label: 'Langues', value: 'Français (natif) · Anglais (professionnel)' }
  ];
}
