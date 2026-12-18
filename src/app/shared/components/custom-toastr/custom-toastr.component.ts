import {Component} from '@angular/core';
import {Toast} from 'ngx-toastr';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-custom-toastr',
  templateUrl: './custom-toastr.component.html',
  styleUrls: ['./custom-toastr.component.css'],
  imports: [
    NgClass
  ]
})
export class CustomToastrComponent extends Toast {

  icons: Record<string, string> = {
    'toast-error': 'fa-circle-xmark',
    'toast-success': 'fa-circle-check',
    'toast-warning': 'fa-triangle-exclamation',
    'toast-info': 'fa-circle-exclamation',
  };

  progressClasses: Record<string, string> = {
    'toast-error': 'progress-error',
    'toast-success': 'progress-success',
    'toast-warning': 'progress-warning',
    'toast-info': 'progress-info',
  };

  action(event: Event) {
    event.stopPropagation();
    this.toastPackage.triggerAction();
    return false;
  }
}
