import {Component, computed, Input, signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';

interface Bar {
  date: string;
  revenue: number;
  orders: number;
  x: number;
  y: number;
  height: number;
}

@Component({
  selector: 'app-sales-chart',
  imports: [DatePipe, MoneyPipe],
  templateUrl: './sales-chart.component.html',
  styleUrl: './sales-chart.component.css'
})
export class SalesChartComponent {
  readonly height = 160;
  readonly slot = 12;
  readonly gap = 3;

  private days = signal<{ date: string; revenue: number; orders: number }[]>([]);
  hovered = signal<Bar | null>(null);

  @Input() set data(value: { date: string; revenue: number; orders: number }[] | null | undefined) {
    this.days.set(value ?? []);
    this.hovered.set(null);
  }

  max = computed(() => Math.max(0, ...this.days().map(d => d.revenue)));
  width = computed(() => Math.max(1, this.days().length * this.slot));
  bars = computed<Bar[]>(() => {
    const max = this.max() || 1;
    return this.days().map((day, i) => {
      const height = day.revenue > 0 ? Math.max(2, (day.revenue / max) * (this.height - 8)) : 0;
      return {...day, x: i * this.slot + this.gap / 2, y: this.height - height, height};
    });
  });
  labels = computed(() => {
    const days = this.days();
    if (!days.length) {
      return [];
    }
    const picks = [0, Math.floor((days.length - 1) / 2), days.length - 1];
    return [...new Set(picks)].map(i => days[i].date);
  });
  totalOrders = computed(() => this.days().reduce((sum, d) => sum + d.orders, 0));
}
