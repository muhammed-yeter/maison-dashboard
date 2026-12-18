import {Component, inject, OnInit, signal} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {finalize} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {ContentService} from '../../../../core/services/content.service';
import {errorMessage, fieldErrors} from '../../../../shared/utils/http.util';
import {SizeTableModel} from '../../../../core/models/content.model';

interface TableDraft {
  title: string;
  caption: string;
  headers: string[];
  rows: string[][];
}

const TAB_NAMES: Record<string, string> = {women: 'Women', men: 'Men', denim: 'Denim'};

@Component({
  selector: 'app-size-guide',
  imports: [NgClass, DatePipe, FormsModule, PageTitleComponent, NoDataComponent, FieldErrorComponent],
  templateUrl: './size-guide.component.html',
  styleUrl: './size-guide.component.css'
})
export class SizeGuideComponent implements OnInit {
  private contentService = inject(ContentService);
  private toastr = inject(ToastrService);

  readonly maxColumns = 8;
  readonly maxRows = 30;
  tables = signal<SizeTableModel[]>([]);
  loading = signal(true);
  saving = signal(false);
  selected = signal<SizeTableModel | null>(null);
  errors = signal<Record<string, string>>({});
  draft: TableDraft | null = null;
  private savedJson = '';

  ngOnInit() {
    this.contentService.getSizeTables().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: tables => {
        this.tables.set(tables);
        if (tables.length) {
          this.open(tables[0], true);
        }
      },
    });
  }

  tabName(key: string): string {
    return TAB_NAMES[key] ?? key;
  }

  isDirty(): boolean {
    return !!this.draft && JSON.stringify(this.draft) !== this.savedJson;
  }

  open(table: SizeTableModel, force = false) {
    if (!force && this.selected()?.key === table.key) {
      return;
    }
    if (!force && this.isDirty() && !confirm('You have changes that aren\'t saved. Leave them?')) {
      return;
    }
    this.selected.set(table);
    this.errors.set({});
    this.draft = {
      title: table.title, caption: table.caption, headers: [...table.headers], rows: table.rows.map(r => [...r]),
    };
    this.savedJson = JSON.stringify(this.draft);
  }

  addColumn() {
    const d = this.draft;
    if (!d || d.headers.length >= this.maxColumns) {
      return;
    }
    d.headers.push('');
    d.rows.forEach(r => r.push(''));
  }

  removeColumn(index: number) {
    const d = this.draft;
    if (!d || d.headers.length <= 1) {
      return;
    }
    d.headers.splice(index, 1);
    d.rows.forEach(r => r.splice(index, 1));
  }

  addRow() {
    const d = this.draft;
    if (!d || d.rows.length >= this.maxRows) {
      return;
    }
    d.rows.push(d.headers.map(() => ''));
  }

  removeRow(index: number) {
    this.draft?.rows.splice(index, 1);
  }

  moveRow(index: number, by: number) {
    const rows = this.draft?.rows;
    if (!rows || index + by < 0 || index + by >= rows.length) {
      return;
    }
    const [row] = rows.splice(index, 1);
    rows.splice(index + by, 0, row);
  }

  discard() {
    const table = this.selected();
    if (table) {
      this.open(table, true);
    }
  }

  save() {
    const table = this.selected();
    const d = this.draft;
    if (!table || !d) {
      return;
    }
    const body = {
      title: d.title.trim(), caption: d.caption.trim(),
      headers: d.headers.map(h => h.trim()),
      rows: d.rows.map(r => r.map(c => c.trim())),
    };
    const errors: Record<string, string> = {};
    if (!body.title) {
      errors['title'] = 'Give the table a title.';
    }
    if (body.headers.some(h => !h)) {
      errors['headers'] = 'Name every column.';
    }
    body.rows.forEach((r, i) => {
      if (r.every(c => !c)) {
        errors[`rows[${i}]`] = 'This row is empty. Fill it in or remove it.';
      }
    });
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      this.toastr.error('Some fields need a look before saving.');
      return;
    }
    this.saving.set(true);
    this.contentService.updateSizeTable(table.key, body).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: saved => {
        this.tables.update(list => list.map(t => t.key === table.key ? saved : t));
        this.open(saved, true);
        this.toastr.success(`${this.tabName(table.key)} sizes saved.`);
      },
      error: (err: HttpErrorResponse) => {
        this.errors.set(fieldErrors(err));
        this.toastr.error(errorMessage(err));
      },
    });
  }

  rowError(index: number): string {
    return this.errors()[`rows[${index}]`] ?? '';
  }
}
