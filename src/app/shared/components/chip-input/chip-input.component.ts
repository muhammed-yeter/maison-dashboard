import {Component, EventEmitter, Input, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-chip-input',
  imports: [FormsModule],
  templateUrl: './chip-input.component.html',
  styleUrl: './chip-input.component.css'
})
export class ChipInputComponent {
  @Input() values: string[] = [];
  @Input() placeholder: string = 'Type and press Enter';
  @Input() upper: boolean = false;
  @Input() sortable: boolean = true;
  @Output() valuesChange = new EventEmitter<string[]>();
  text = '';

  add() {
    let value = this.text.trim();
    if (!value) {
      return;
    }
    if (this.upper) {
      value = value.toUpperCase();
    }
    if (!this.values.includes(value)) {
      this.valuesChange.emit([...this.values, value]);
    }
    this.text = '';
  }

  remove(index: number) {
    this.valuesChange.emit(this.values.filter((_, i) => i !== index));
  }

  move(index: number, step: number) {
    const target = index + step;
    if (target < 0 || target >= this.values.length) {
      return;
    }
    const next = [...this.values];
    [next[index], next[target]] = [next[target], next[index]];
    this.valuesChange.emit(next);
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.add();
    } else if (event.key === 'Backspace' && !this.text && this.values.length) {
      this.remove(this.values.length - 1);
    }
  }
}
