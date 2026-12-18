import {Component, Input, OnInit} from '@angular/core';
import {AsyncPipe} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {SearchService} from '../../../core/services/search.service';

@Component({
  selector: 'app-search-box',
  imports: [FormsModule, AsyncPipe],
  templateUrl: './search-box.component.html',
  styleUrl: './search-box.component.css'
})
export class SearchBoxComponent implements OnInit {
  @Input({required: true}) service!: SearchService;
  @Input() placeholder: string = 'Search';
  text = '';

  ngOnInit() {
    this.text = this.service.value;
  }

  onInput(value: string) {
    this.service.setSearch(value);
  }

  clear() {
    this.text = '';
    this.service.setSearch('');
  }
}
