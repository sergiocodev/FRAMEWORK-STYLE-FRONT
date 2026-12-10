import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, filter } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private router = inject(Router);
  private isDarkTheme = new BehaviorSubject<boolean>(false);
  isDarkTheme$ = this.isDarkTheme.asObservable();

  constructor() {
    this.syncThemeForUrl(window.location.pathname);

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.syncThemeForUrl(event.urlAfterRedirects);
      });
  }

  private isForcedLightRoute(url: string): boolean {
    const path = url.split('?')[0].split('#')[0];
    return path === '/login' || path.startsWith('/login/') ||
           path === '/register' || path.startsWith('/register/');
  }

  private syncThemeForUrl(url: string): void {
    if (this.isForcedLightRoute(url)) {
      this.applyTheme(false, false);
      return;
    }

    const savedTheme = localStorage.getItem('app-theme');
    this.applyTheme(savedTheme === 'dark', false);
  }

  private applyTheme(isDark: boolean, persist: boolean): void {
    this.isDarkTheme.next(isDark);
    if (persist) {
      localStorage.setItem('app-theme', isDark ? 'dark' : 'light');
    }
    document.documentElement.setAttribute('data-bs-theme', isDark ? 'dark' : 'light');
  }

  setDarkTheme(isDark: boolean) {
    if (this.isForcedLightRoute(this.router.url)) {
      this.applyTheme(false, false);
      return;
    }
    this.applyTheme(isDark, true);
  }

  toggleTheme() {
    this.setDarkTheme(!this.isDarkTheme.value);
  }
}
