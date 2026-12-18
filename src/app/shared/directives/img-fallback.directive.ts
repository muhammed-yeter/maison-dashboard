import {Directive, ElementRef, HostListener, inject} from '@angular/core';

@Directive({
  selector: 'img[appImgFallback]',
  standalone: true
})
export class ImgFallbackDirective {
  private el = inject(ElementRef<HTMLImageElement>);

  @HostListener('error')
  onError() {
    this.el.nativeElement.style.visibility = 'hidden';
  }

  @HostListener('load')
  onLoad() {
    this.el.nativeElement.style.visibility = '';
  }
}
