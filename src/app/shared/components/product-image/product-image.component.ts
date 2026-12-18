import {Component, Input} from '@angular/core';
import {NgClass} from '@angular/common';
import {ImgFallbackDirective} from '../../directives/img-fallback.directive';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-product-image',
  imports: [NgClass, ImgFallbackDirective],
  templateUrl: './product-image.component.html',
  styleUrl: './product-image.component.css'
})
export class ProductImageComponent {
  @Input() src: string | null = null;
  @Input() alt: string = '';
  @Input() size_class: string = 'min-h-32 h-32 w-28';
  @Input() fit_to_box: boolean = false;

  get resolved(): string | null {
    return resolveImageUrl(this.src);
  }
}

export function resolveImageUrl(src: string | null | undefined): string | null {
  const url = (src ?? '').trim();
  if (!url) {
    return null;
  }
  if (/^(https?:|data:|blob:)/i.test(url) || url.startsWith('//')) {
    return url;
  }
  return `${environment.storefront_url.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`;
}
