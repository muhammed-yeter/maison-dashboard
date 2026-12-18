import {Component, HostBinding} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {LoadingBarComponent} from '../../../shared/components/loading-bar/loading-bar.component';
import {SidebarComponent} from '../../../features/sidebar/sidebar.component';
import {UserDropdownComponent} from '../../../shared/components/user-dropdown/user-dropdown.component';
import {ThemeDropdownComponent} from '../../../shared/components/theme-dropdown/theme-dropdown.component';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    LoadingBarComponent,
    SidebarComponent,
    UserDropdownComponent,
    ThemeDropdownComponent
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayout {
  storefrontUrl = environment.storefront_url;

  @HostBinding('class')
  get hostClasses(): string {
    return 'flex flex-col min-h-screen';
  }
}
