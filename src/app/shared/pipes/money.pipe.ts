import {inject, Pipe, PipeTransform} from '@angular/core';
import {SettingsService} from '../../core/services/settings.service';

const formatters = new Map<string, Intl.NumberFormat>();

@Pipe({
  name: 'money',
  pure: false,
})
export class MoneyPipe implements PipeTransform {
  private settingsService = inject(SettingsService);

  transform(value: number | null | undefined, currency?: string): string {
    if (value === null || value === undefined || isNaN(Number(value))) {
      return '';
    }
    const code = (currency || this.settingsService.currency() || 'GBP').toUpperCase();
    let formatter = formatters.get(code);
    if (!formatter) {
      try {
        formatter = new Intl.NumberFormat('en-GB', {style: 'currency', currency: code});
      } catch {
        return `${code} ${Number(value).toFixed(2)}`;
      }
      formatters.set(code, formatter);
    }
    return formatter.format(Number(value));
  }
}
