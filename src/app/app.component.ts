import {AfterViewInit, Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AuthenticationService} from './core/services/authentication.service';
import {SettingsService} from './core/services/settings.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements AfterViewInit {
  title = 'Maison Admin';
  private authService = inject(AuthenticationService);
  private settingsService = inject(SettingsService);

  ngAfterViewInit() {
    this.authService.autoLogin().subscribe({
      next: (user) => {
        if (user) {
          this.settingsService.fetchSettings().subscribe();
        }
      },
      error: () => {
      },
    });
  }
}
