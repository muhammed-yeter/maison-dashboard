import {Component, ElementRef, inject, Input, signal, ViewChild} from '@angular/core';
import {NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {finalize} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {ProductService} from '../../../../core/services/product.service';
import {SettingsService} from '../../../../core/services/settings.service';
import {errorMessage, fieldErrors} from '../../../../shared/utils/http.util';
import {DiscountType} from '../../../../core/models/product.model';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';

@Component({
  selector: 'app-bulk-discount-btn',
  imports: [NgClass, FormsModule, FieldErrorComponent],
  templateUrl: './bulk-discount-btn.component.html',
  styleUrl: './bulk-discount-btn.component.css'
})
export class BulkDiscountBtnComponent {
  private productService = inject(ProductService);
  private toastr = inject(ToastrService);
  settingsService = inject(SettingsService);

  @Input({required: true}) target!: 'category' | 'collection';
  @Input({required: true}) id!: number;
  @Input({required: true}) name!: string;
  @ViewChild('discountModal') discountModal!: ElementRef<HTMLDialogElement>;

  discount_type: DiscountType = 'percentage';
  discount_amount: number | null = null;
  saving = signal(false);
  errors = signal<Record<string, string>>({});

  open() {
    this.discount_type = 'percentage';
    this.discount_amount = null;
    this.errors.set({});
    this.discountModal.nativeElement.showModal();
  }

  close() {
    this.discountModal.nativeElement.close();
  }

  apply() {
    const amount = Number(this.discount_amount);
    if (this.discount_amount === null || (this.discount_amount as unknown) === '' || !(amount > 0)) {
      this.errors.set({discount_amount: 'Enter a discount above 0.'});
      return;
    }
    if (this.discount_type === 'percentage' && amount >= 100) {
      this.errors.set({discount_amount: 'A percentage discount must be below 100.'});
      return;
    }
    this.send(this.discount_type, amount);
  }

  clear() {
    this.send(null, null);
  }

  private send(discount_type: DiscountType | null, discount_amount: number | null) {
    this.errors.set({});
    this.saving.set(true);
    this.productService.bulkDiscount({target: this.target, id: this.id, discount_type, discount_amount})
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: res => {
          const what = discount_type ? 'Discount applied' : 'Discount removed';
          this.toastr.success(`${what} on ${res.updated} ${res.updated === 1 ? 'product' : 'products'} in ${this.name}.`);
          this.productService.reload();
          this.close();
        },
        error: (err: HttpErrorResponse) => {
          this.errors.set(fieldErrors(err));
          this.toastr.error(errorMessage(err));
        },
      });
  }
}
