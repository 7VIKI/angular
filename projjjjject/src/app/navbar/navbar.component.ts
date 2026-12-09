import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ApiService } from '../api.service';

@Component({selector:'app-navbar', standalone:true, imports:[RouterLink, RouterLinkActive], templateUrl:'./navbar.component.html', styleUrl:'./navbar.component.css'})
export class NavbarComponent {
  readonly api = inject(ApiService);
  private router = inject(Router);
  open = signal(false);
  scrolled = signal(window.scrollY > 10);
  toggle() { this.open.update(value => !value); }
  close() { this.open.set(false); }
  @HostListener('window:scroll') onScroll() { this.scrolled.set(window.scrollY > 10); }
  @HostListener('window:resize') onResize() { if (window.innerWidth > 768) this.close(); }
  @HostListener('document:keydown.escape') onEscape() { this.close(); }
  logout() { this.close(); this.api.logout(); void this.router.navigate(['/login']); }
}
