import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, HostListener, NgZone, OnDestroy } from '@angular/core';
import { PROFILE } from '../../core/data/portfolio-data';
import { MagneticDirective } from '../../core/directives/magnetic.directive';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MagneticDirective],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements AfterViewInit, OnDestroy {
  profile = PROFILE;
  scrolled = false;
  hidden = false;
  menuOpen = false;
  active = 'hero';
  time = '';

  links = [
    { label: 'À propos', id: 'about' },
    { label: 'Expérience', id: 'experience' },
    { label: 'Projets', id: 'projects' },
    { label: 'Compétences', id: 'skills' },
    { label: 'Parcours', id: 'education' },
    { label: 'Démos', id: 'project-videos' },
    { label: 'Contact', id: 'contact' }
  ];

  private observer?: IntersectionObserver;
  private clock?: ReturnType<typeof setInterval>;
  private lastY = 0;

  constructor(private zone: NgZone) {}

  get activeIndex(): number {
    return this.links.findIndex((l) => l.id === this.active);
  }

  get activeLabel(): string {
    return this.activeIndex >= 0 ? this.links[this.activeIndex].label : 'Accueil';
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) this.zone.run(() => (this.active = entry.target.id));
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    ['hero', ...this.links.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) this.observer!.observe(el);
    });

    const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
    const tick = () => (this.time = fmt.format(new Date()));
    tick();
    this.clock = setInterval(tick, 15000);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    clearInterval(this.clock);
    document.body.style.overflow = '';
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    this.scrolled = y > 30;
    // Hide the bar when scrolling down, show it again when scrolling up.
    this.hidden = !this.menuOpen && y > 400 && y > this.lastY;
    this.lastY = y;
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

  pad(n: number): string {
    return String(n).padStart(2, '0');
  }
}
