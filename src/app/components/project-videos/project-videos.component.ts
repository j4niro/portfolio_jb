import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy } from '@angular/core';
import { RevealDirective } from '../../core/directives/reveal.directive';
import { TiltDirective } from '../../core/directives/tilt.directive';
import { SafeUrlPipe } from '../../core/pipes/safe-url.pipe';
import { PROJECT_VIDEOS } from '../../core/data/portfolio-data';
import { ProjectVideo } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-project-videos',
  standalone: true,
  imports: [CommonModule, RevealDirective, TiltDirective, SafeUrlPipe],
  templateUrl: './project-videos.component.html',
  styleUrl: './project-videos.component.scss'
})
export class ProjectVideosComponent implements OnDestroy {
  videos = PROJECT_VIDEOS;
  activeVideo: ProjectVideo | null = null;

  open(video: ProjectVideo): void {
    if (video.videoUrl) {
      this.activeVideo = video;
      document.body.style.overflow = 'hidden';
    }
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.activeVideo = null;
    document.body.style.overflow = '';
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  isLocalVideo(url?: string): boolean {
    return !!url && !url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('www.');
  }
}
