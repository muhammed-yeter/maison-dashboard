import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {Subscription} from 'rxjs';
import {InfiniteScrollDirective} from 'ngx-infinite-scroll';
import {ToastrService} from 'ngx-toastr';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {SearchBoxComponent} from '../../../../shared/components/search-box/search-box.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {ReviewService} from '../../../../core/services/review.service';
import {ReviewSearchService} from '../../../../core/services/reviewSearch.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';
import {REVIEW_STATUS_LABELS, ReviewModel, ReviewStatus} from '../../../../core/models/marketing.model';
import {environment} from '../../../../../environments/environment';

@Component({
  selector: 'app-reviews',
  imports: [NgClass, DatePipe, InfiniteScrollDirective, PageTitleComponent, SearchBoxComponent, NoDataComponent,
    AlertDialogComponent, ProductImageComponent],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class ReviewsComponent implements OnInit, OnDestroy {
  reviewService = inject(ReviewService);
  search = inject(ReviewSearchService);
  private bodyStyleService = inject(BodyStyleService);
  private toastr = inject(ToastrService);
  private subscription?: Subscription;

  labels = REVIEW_STATUS_LABELS;
  stars = [1, 2, 3, 4, 5];
  shopUrl = environment.storefront_url.replace(/\/+$/, '');
  tabs: { value: '' | ReviewStatus; label: string }[] = [
    {value: 'pending', label: 'Waiting'},
    {value: 'approved', label: 'Shown'},
    {value: 'hidden', label: 'Hidden'},
    {value: '', label: 'All'},
  ];

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.subscription = this.search.search$.subscribe(text => {
      this.reviewService.search.set(text);
      this.reviewService.reload();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.bodyStyleService.enableScroll();
  }

  changeStatus(status: '' | ReviewStatus) {
    this.reviewService.status.set(status);
    this.reviewService.reload();
  }

  count(status: '' | ReviewStatus): number | null {
    return status ? this.reviewService.tabCounts()[status] : null;
  }

  onScroll() {
    this.reviewService.loadNextPage();
  }

  setStatus(review: ReviewModel, status: ReviewStatus) {
    this.reviewService.changeStatus(review, status).subscribe({
      next: () => this.toastr.success(status === 'approved' ? 'The review is on the product page.'
        : status === 'hidden' ? 'The review is hidden from the shop.' : 'The review is back in the waiting list.'),
    });
  }

  remove(review: ReviewModel) {
    this.reviewService.deleteReview(review).subscribe({
      next: () => this.toastr.success('Review deleted.'),
    });
  }

  badgeClass(status: ReviewStatus): string {
    return status === 'pending' ? 'badge-warning' : status === 'approved' ? 'badge-success' : 'badge-ghost';
  }
}
