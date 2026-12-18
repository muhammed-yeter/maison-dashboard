import {Component, inject, OnDestroy, OnInit, signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Subscription, finalize} from 'rxjs';
import {InfiniteScrollDirective} from 'ngx-infinite-scroll';
import {ToastrService} from 'ngx-toastr';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {SearchBoxComponent} from '../../../../shared/components/search-box/search-box.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {NewsletterService} from '../../../../core/services/newsletter.service';
import {saveBlob} from '../../../../shared/utils/file.util';
import {NewsletterSearchService} from '../../../../core/services/newsletterSearch.service';
import {CustomerService} from '../../../../core/services/customer.service';
import {CustomerSearchService} from '../../../../core/services/customerSearch.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';
import {SubscriberModel} from '../../../../core/models/marketing.model';

@Component({
  selector: 'app-newsletter',
  imports: [DatePipe, RouterLink, InfiniteScrollDirective, PageTitleComponent, SearchBoxComponent, NoDataComponent, AlertDialogComponent],
  templateUrl: './newsletter.component.html',
  styleUrl: './newsletter.component.css'
})
export class NewsletterComponent implements OnInit, OnDestroy {
  newsletter = inject(NewsletterService);
  search = inject(NewsletterSearchService);
  private customerService = inject(CustomerService);
  private customerSearch = inject(CustomerSearchService);
  private bodyStyleService = inject(BodyStyleService);
  private toastr = inject(ToastrService);
  private subscription?: Subscription;
  exporting = signal(false);

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.subscription = this.search.search$.subscribe(text => {
      this.newsletter.search.set(text);
      this.newsletter.reload();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.bodyStyleService.enableScroll();
  }

  onScroll() {
    this.newsletter.loadNextPage();
  }

  download() {
    this.exporting.set(true);
    this.newsletter.exportSubscribers().pipe(finalize(() => this.exporting.set(false))).subscribe({
      next: blob => saveBlob(blob, `newsletter-${new Date().toISOString().slice(0, 10)}.csv`),
    });
  }

  remove(subscriber: SubscriberModel) {
    this.newsletter.deleteSubscriber(subscriber.id).subscribe({
      next: () => this.toastr.success(`${subscriber.email} is off the newsletter list.`),
    });
  }

  openCustomer(subscriber: SubscriberModel) {
    this.customerSearch.setSearch(subscriber.email);
    this.customerService.selectedCustomerId.set(subscriber.customer?.id ?? null);
  }
}
