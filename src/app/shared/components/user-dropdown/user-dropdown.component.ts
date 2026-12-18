import {Component, computed, inject} from '@angular/core';
import {AuthenticationService} from '../../../core/services/authentication.service';

@Component({
  selector: 'app-user-dropdown',
  templateUrl: './user-dropdown.component.html',
  styleUrl: './user-dropdown.component.css'
})
export class UserDropdownComponent {
  private authService = inject(AuthenticationService);

  user_name = computed(() => {
    const user = this.authService.currentUser();
    if (!user) {
      return '';
    }
    return `${user.first_name} ${user.last_name}`.trim() || user.email;
  });
  email = computed(() => this.authService.currentUser()?.email ?? '');

  logout() {
    this.authService.logout();
  }
}
