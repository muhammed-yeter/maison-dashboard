import {Component, HostBinding} from '@angular/core';
import {RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  imports: [
    RouterOutlet,
  ],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css'
})
export class AuthLayout {

  @HostBinding('class')
  get hostClasses(): string {
    return 'flex flex-col min-h-screen';
  }

}
