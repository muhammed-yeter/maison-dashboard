import {Component, EventEmitter, Input, Output} from '@angular/core';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-category-button',
  imports: [NgClass],
  templateUrl: './category-button.component.html',
  styleUrl: './category-button.component.css'
})
export class CategoryButtonComponent {
  @Input() title: string = '';
  @Input() selected: boolean = false;
  @Input() size_class: string = 'min-h-14';
  @Output() pressed = new EventEmitter<void>();
}
