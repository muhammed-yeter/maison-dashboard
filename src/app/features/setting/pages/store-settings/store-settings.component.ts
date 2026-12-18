import {Component, inject, OnInit, signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {finalize} from 'rxjs';
import {SettingsService} from '../../../../core/services/settings.service';
import {fieldErrors} from '../../../../shared/utils/http.util';
import {StoreSettingsModel} from '../../../../core/models/settings.model';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-store-settings',
  imports: [DatePipe, FormsModule, TopPaneComponent, FieldErrorComponent, NoDataComponent, MoneyPipe],
  templateUrl: './store-settings.component.html',
  styleUrl: './store-settings.component.css'
})
export class StoreSettingsComponent implements OnInit {
  settingsService = inject(SettingsService);
  private toastr = inject(ToastrService);

  model: StoreSettingsModel | null = null;
  loading = signal(true);
  saving = signal(false);
  errors = signal<Record<string, string>>({});

  currencies = ['GBP', 'EUR', 'USD', 'TRY', 'CHF', 'SEK', 'DKK', 'NOK', 'PLN', 'CAD', 'AUD', 'JPY'];

  ngOnInit() {
    this.settingsService.fetchSettings().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: settings => this.model = structuredClone(settings),
    });
  }

  save() {
    if (!this.model) {
      return;
    }
    const errors = this.validate(this.model);
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      return;
    }
    this.saving.set(true);
    this.settingsService.updateSettings(this.model).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: saved => {
        this.model = structuredClone(saved);
        this.toastr.success('Settings saved. The shop uses them from its next visit.');
      },
      error: err => this.errors.set(fieldErrors(err)),
    });
  }

  private validate(m: StoreSettingsModel): Record<string, string> {
    const errors: Record<string, string> = {};
    const money = (v: unknown) => v !== null && v !== '' && !isNaN(Number(v)) && Number(v) >= 0;
    if (!m.store_name.trim()) {
      errors['store_name'] = 'Enter the store name.';
    }
    if (!/^[A-Za-z]{3}$/.test(m.currency.trim())) {
      errors['currency'] = 'Use a three-letter code such as GBP, EUR or TRY.';
    }
    if (!money(m.free_shipping_from)) {
      errors['free_shipping_from'] = 'Enter 0 or more.';
    }
    if (!money(m.shipping.standard)) {
      errors['shipping.standard'] = 'Enter 0 or more.';
    }
    if (!money(m.shipping.express)) {
      errors['shipping.express'] = 'Enter 0 or more.';
    }
    const days = Number(m.returns_days);
    if (!Number.isInteger(days) || days < 0 || days > 365) {
      errors['returns_days'] = 'Enter a whole number from 0 to 365.';
    }
    const low = Number(m.low_stock_at);
    if (!Number.isInteger(low) || low < 0 || low > 100) {
      errors['low_stock_at'] = 'Enter a whole number from 0 to 100.';
    }
    return errors;
  }
}
