import {Directive, HostListener, Input, OnInit} from '@angular/core';

export const DEFAULT_THEME = 'maison';

@Directive({
  selector: '[appThemeToggle]',
  standalone: true
})
export class ThemeToggleDirective implements OnInit {
  @Input('appThemeToggle') themeName!: string;

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('active-theme');
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }

  @HostListener('click')
  onClick() {
    document.documentElement.setAttribute('data-theme', this.themeName);
    localStorage.setItem('active-theme', this.themeName);
  }
}
