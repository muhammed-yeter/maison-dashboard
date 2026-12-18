import {Component, inject, OnDestroy, OnInit, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {HttpErrorResponse} from '@angular/common/http';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../../../core/services/authentication.service';
import {SettingsService} from '../../../../core/services/settings.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';
import {LoginModel} from '../../../../core/models/user.model';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit, OnDestroy {
  private authService = inject(AuthenticationService);
  private settingsService = inject(SettingsService);
  private bodyStyleService = inject(BodyStyleService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  user: LoginModel = {email: '', password: ''};
  loading = signal(false);
  errorText = signal('');
  store_name = this.settingsService.store_name;

  ngOnInit() {
    this.bodyStyleService.disableScroll();
  }

  ngOnDestroy() {
    this.bodyStyleService.enableScroll();
  }

  logUserIn() {
    if (!this.user.email.trim() || !this.user.password) {
      this.errorText.set('Enter your email and password.');
      return;
    }
    this.loading.set(true);
    this.errorText.set('');
    this.authService.loginUser({email: this.user.email.trim(), password: this.user.password}).subscribe({
      next: () => {
        this.loading.set(false);
        this.settingsService.fetchSettings().subscribe({error: () => undefined});
        this.router.navigate(['/dashboard']);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        if (err instanceof HttpErrorResponse) {
          this.errorText.set(err.status === 401 ? 'Wrong email or password.' : '');
        } else {
          const message = err instanceof Error ? err.message : 'Sign-in failed.';
          this.errorText.set(message);
          this.toastr.error(message);
        }
      }
    });
  }
}
