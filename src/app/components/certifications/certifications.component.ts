import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { CERTIFICATIONS } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-certifications',
  standalone: true,
  imports: [CommonModule, RevealDirective, TiltDirective],
  templateUrl: './certifications.component.html',
  styleUrl: './certifications.component.scss'
})
export class CertificationsComponent {
  certifications = CERTIFICATIONS;
}
