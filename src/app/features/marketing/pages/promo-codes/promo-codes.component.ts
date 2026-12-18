import {Component, ElementRef, inject, OnInit, signal, ViewChild} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {finalize} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';
import {PromoCodeService} from '../../../../core/services/promoCode.service';
import {errorMessage, fieldErrors} from '../../../../shared/utils/http.util';
import {PROMO_STATE_LABELS, PromoInputModel, PromoModel, PromoState} from '../../../../core/models/marketing.model';

function blank(): PromoInputModel {
  return {code: '', description: '', kind: 'percent', value: null, min_subtotal: null, starts_on: null, ends_on: null,
    max_uses: null, once_per_customer: false, is_active: true};
}

@Component({
  selector: 'app-promo-codes',
  imports: [NgClass, DatePipe, FormsModule, PageTitleComponent, NoDataComponent, AlertDialogComponent, FieldErrorComponent, MoneyPipe],
  templateUrl: './promo-codes.component.html',
  styleUrl: './promo-codes.component.css'
})
export class PromoCodesComponent implements OnInit {
  promoCodeService = inject(PromoCodeService);
  private toastr = inject(ToastrService);

  @ViewChild('formDialog') formDialog!: ElementRef<HTMLDialogElement>;

  labels = PROMO_STATE_LABELS;
  form: PromoInputModel = blank();
  editingId: number | null = null;
  codeLocked = false;
  errors = signal<Record<string, string>>({});
  saving = signal(false);

  ngOnInit() {
    this.promoCodeService.fetchCoupons();
  }

  openNew() {
    this.form = blank();
    this.editingId = null;
    this.codeLocked = false;
    this.errors.set({});
    this.formDialog.nativeElement.showModal();
  }

  openEdit(promo: PromoModel) {
    const {code, description, kind, value, min_subtotal, starts_on, ends_on, max_uses, once_per_customer, is_active} = promo;
    this.form = {code, description, kind, value, min_subtotal: min_subtotal || null, starts_on, ends_on, max_uses, once_per_customer, is_active};
    this.editingId = promo.id;
    this.codeLocked = promo.order_count > 0 || promo.used_count > 0;
    this.errors.set({});
    this.formDialog.nativeElement.showModal();
  }

  closeForm() {
    this.formDialog.nativeElement.close();
  }

  save() {
    const f = this.form;
    const errors: Record<string, string> = {};
    f.code = f.code.replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9_-]{3,30}$/.test(f.code)) {
      errors['code'] = 'Use 3 to 30 letters, numbers, - or _.';
    }
    const value = Number(f.value);
    if (f.value === null || f.value as unknown === '' || isNaN(value) || value <= 0) {
      errors['value'] = 'Enter more than 0.';
    } else if (f.kind === 'percent' && value > 100) {
      errors['value'] = "A percentage can't be more than 100.";
    }
    if (f.starts_on && f.ends_on && f.ends_on < f.starts_on) {
      errors['ends_on'] = "The end date can't be before the start date.";
    }
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      return;
    }
    const body: PromoInputModel = {
      ...f,
      description: f.description.trim(),
      value,
      min_subtotal: f.min_subtotal === null || f.min_subtotal as unknown === '' ? 0 : Number(f.min_subtotal),
      max_uses: f.max_uses === null || f.max_uses as unknown === '' ? null : Number(f.max_uses),
      starts_on: f.starts_on || null,
      ends_on: f.ends_on || null,
    };
    this.saving.set(true);
    this.promoCodeService.savePromoCode(body, this.editingId).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: saved => {
        this.toastr.success(this.editingId === null ? `${saved.code} is ready to use.` : `${saved.code} saved.`);
        this.closeForm();
      },
      error: (err: HttpErrorResponse) => {
        const found = fieldErrors(err);
        this.errors.set(found);
        if (!Object.keys(found).length) {
          this.toastr.error(errorMessage(err));
        }
      },
    });
  }

  toggle(promo: PromoModel) {
    this.promoCodeService.togglePromoCode(promo, !promo.is_active).subscribe({
      next: saved => this.toastr.success(saved.is_active ? `${saved.code} is switched on.` : `${saved.code} is switched off.`),
    });
  }

  remove(promo: PromoModel) {
    this.promoCodeService.deletePromoCode(promo).subscribe({
      next: () => this.toastr.success(`${promo.code} deleted.`),
    });
  }

  stateClass(state: PromoState): string {
    return state === 'live' ? 'badge-success' : state === 'scheduled' ? 'badge-info' : state === 'off' ? 'badge-ghost' : 'badge-warning';
  }
}
