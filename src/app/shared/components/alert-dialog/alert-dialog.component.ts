import {Component, ElementRef, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-alert-dialog',
  imports: [NgClass],
  templateUrl: './alert-dialog.component.html',
  styleUrl: './alert-dialog.component.css',
})
export class AlertDialogComponent {
  @Input() type: 'warning' | 'error' | 'info' | 'success' | 'empty' = 'empty';
  @Input() title: string = '';
  @Input() btn_color: string = 'btn-primary';
  @Input() icon_class: string = '';
  @Input() btn_size: string = '';
  @Input() message: string = '';
  @Input() header: string = '';
  @Input() okay: boolean = false;
  @Input() disabled: boolean = false;
  @Input() confirm_label: string = 'Yes';
  @Output() callback = new EventEmitter<void>();

  @ViewChild('dialogModal') dialogModal!: ElementRef<HTMLDialogElement>;

  returnTypeIconClass(type: 'warning' | 'error' | 'info' | 'success' | 'empty') {
    switch (type) {
      case 'warning':
        return 'text-warning fa-triangle-exclamation';
      case 'success':
        return 'text-success fa-circle-check';
      case 'info':
        return 'text-info fa-circle-info';
      case 'error':
        return 'text-error fa-circle-xmark';
      default:
        return 'text-error fa-circle-question';
    }
  }

  confirm(event: Event) {
    event.stopPropagation();
    this.dialogModal.nativeElement.close();
    this.callback.emit();
  }
}
