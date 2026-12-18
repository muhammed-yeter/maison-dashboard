import {Component, Input} from '@angular/core';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-button-tab',
  templateUrl: './button-tab.component.html',
  styleUrls: ['./button-tab.component.css'],
  imports: [
    NgClass
  ]
})
export class ButtonTabComponent {
  @Input() title: string = '';
  @Input() is_active: boolean = false;
  @Input() badge: string | number | null = null;
}
