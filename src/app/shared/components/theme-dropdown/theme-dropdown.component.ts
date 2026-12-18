import {Component, OnInit} from '@angular/core';
import {DEFAULT_THEME, ThemeToggleDirective} from '../../directives/theme-toggle.directive';

@Component({
  selector: 'app-theme-dropdown',
  imports: [ThemeToggleDirective],
  templateUrl: './theme-dropdown.component.html',
  styleUrl: './theme-dropdown.component.css',
})
export class ThemeDropdownComponent implements OnInit {
  activeTheme: string = DEFAULT_THEME;

  themes = [
    {label: 'Dark', value: 'maison-dark', type: 'dark'},
    {label: 'Light', value: 'maison', type: 'light'},
  ];

  ngOnInit(): void {
    this.activeTheme = localStorage.getItem('active-theme') || DEFAULT_THEME;
    document.documentElement.setAttribute('data-theme', this.activeTheme);
  }

  setActiveTheme(themeValue: string) {
    this.activeTheme = themeValue;
    localStorage.setItem('active-theme', themeValue);
  }
}
