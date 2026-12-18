import {Injectable} from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class BodyStyleService {
  private originalOverflowY: string | null = null;

  disableScroll() {
    const body = document.body;
    if (!this.originalOverflowY) {
      this.originalOverflowY = body.style.overflowY;
    }
    window.scrollTo(0, 0);
    body.style.overflowY = 'hidden';
  }

  enableScroll() {
    document.body.style.overflowY = this.originalOverflowY || 'auto';
    this.originalOverflowY = null;
  }
}
