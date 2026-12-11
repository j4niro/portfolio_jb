import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, HostListener, NgZone, OnDestroy } from '@angular/core';
import { PROFILE } from '../../core/data/portfolio-data';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements AfterViewInit, OnDestroy {
  profile = PROFILE;
  scrolled = false;
  menuOpen = false;
  active = 'hero';

  links = [
    { label: 'À propos', id: 'about' },
    { label: 'Expérience', id: 'experience' },
    { label: 'Projets', id: 'projects' },
    { label: 'Compétences', id: 'skills' },
    { label: 'Formation', id: 'education' },
    { label: 'Démos', id: 'project-videos' },
    { label: 'Contact', id: 'contact' }
  ];

  private observer?: IntersectionObserver;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    // Scrollspy: highlight the section currently crossing the middle of the viewport.
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.zone.run(() => (this.active = entry.target.id));
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ['hero', ...this.links.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) this.observer!.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    document.body.style.overflow = '';
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled = window.scrollY > 20;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen) this.closeMenu();
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    document.body.style.overflow = this.menuOpen ? 'hidden' : '';
  }

  closeMenu(): void {
    this.menuOpen = false;
    document.body.style.overflow = '';
  }
}
