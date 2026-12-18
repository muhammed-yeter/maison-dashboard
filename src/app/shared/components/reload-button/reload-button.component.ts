import {Component, EventEmitter, Input, Output} from '@angular/core';

@Component({
  selector: 'app-reload-button',
  imports: [],
  templateUrl: './reload-button.component.html',
  styleUrl: './reload-button.component.css'
})
export class ReloadButtonComponent {
  @Input() loading: boolean = false;
  @Output() reload = new EventEmitter<void>();
}
