import {Component, Input} from '@angular/core';

@Component({
  selector: 'app-field-error',
  imports: [],
  templateUrl: './field-error.component.html',
  styleUrl: './field-error.component.css'
})
export class FieldErrorComponent {
  @Input() errors: Record<string, string> = {};
  @Input() field: string = '';
  @Input() prefix: boolean = false;

  get message(): string {
    if (this.errors[this.field]) {
      return this.errors[this.field];
    }
    if (this.prefix) {
      const key = Object.keys(this.errors).find(k => k.startsWith(this.field + '[') || k.startsWith(this.field + '.'));
      return key ? `${key}: ${this.errors[key]}` : '';
    }
    return '';
  }
}
