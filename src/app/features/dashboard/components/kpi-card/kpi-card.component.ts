import {Component, Input} from '@angular/core';
import {DecimalPipe, NgClass} from '@angular/common';

@Component({
  selector: 'app-kpi-card',
  imports: [NgClass, DecimalPipe],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.css'
})
export class KpiCardComponent {
  @Input() label: string = '';
  @Input() value: string = '';
  @Input() icon: string = 'fa-chart-line';
  @Input() icon_color: string = 'bg-primary/10 text-primary';
  @Input() change: number | null | undefined = undefined;
  @Input() change_label: string = '';
  @Input() hint: string = '';
}
