import {Component, Input} from '@angular/core';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-no-data',
  imports: [NgClass],
  templateUrl: './no-data.component.html',
  styleUrl: './no-data.component.css'
})
export class NoDataComponent {
  @Input() desc: string = 'Nothing to show yet.';
  @Input() bg_color: string = 'bg-base-100';
}
