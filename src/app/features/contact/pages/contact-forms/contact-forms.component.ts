import {Component, effect, inject, OnDestroy, OnInit, signal, untracked} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Subscription} from 'rxjs';
import {InfiniteScrollDirective} from 'ngx-infinite-scroll';
import {ToastrService} from 'ngx-toastr';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {ContactService} from '../../../../core/services/contact.service';
import {ContactSearchService} from '../../../../core/services/contactSearch.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';
import {CONTACT_STATUS_LABELS, ContactFormModel, ContactStatus, ContactThreadModel} from '../../../../core/models/contact.model';

@Component({
  selector: 'app-contact-forms',
  imports: [NgClass, DatePipe, FormsModule, InfiniteScrollDirective, TopPaneComponent, NoDataComponent, AlertDialogComponent],
  templateUrl: './contact-forms.component.html',
  styleUrl: './contact-forms.component.css'
})
export class ContactFormsComponent implements OnInit, OnDestroy {
  contactService = inject(ContactService);
  private contactSearch = inject(ContactSearchService);
  private bodyStyleService = inject(BodyStyleService);
  private toastr = inject(ToastrService);
  private subscription?: Subscription;
  private threadRequest?: Subscription;

  labels = CONTACT_STATUS_LABELS;
  statuses: ContactStatus[] = ['open', 'answered', 'closed'];
  tabs: { value: '' | ContactStatus; label: string }[] = [
    {value: 'open', label: 'Open'},
    {value: 'answered', label: 'Answered'},
    {value: 'closed', label: 'Closed'},
    {value: '', label: 'All'},
  ];
  whoOptions = [
    {value: '', label: 'Everyone'},
    {value: 'customers', label: 'Customers'},
    {value: 'guests', label: 'Guests'},
  ];
  sortOptions = [
    {value: 'latest', label: 'Latest activity'},
    {value: 'oldest', label: 'Oldest activity'},
    {value: 'newest-first-message', label: 'Newest messages'},
  ];

  thread = signal<ContactThreadModel | null>(null);
  threadLoading = signal(false);
  replyText = '';
  replyStatus: 'answered' | 'closed' = 'answered';
  sending = signal(false);

  constructor() {
    effect(() => {
      const id = this.contactService.selectedId();
      untracked(() => this.loadThread(id));
    });
  }

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.subscription = this.contactSearch.search$.subscribe(text => {
      this.contactService.search.set(text);
      this.contactService.reload();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.threadRequest?.unsubscribe();
    this.contactService.selectedId.set(null);
    this.bodyStyleService.enableScroll();
  }

  count(status: '' | ContactStatus): number | null {
    if (!status) {
      return null;
    }
    return this.contactService.tabCounts()[status] ?? 0;
  }

  changeStatus(status: '' | ContactStatus) {
    this.contactService.status.set(status);
    this.contactService.reload();
  }

  changeWho(who: '' | 'customers' | 'guests') {
    this.contactService.who.set(who);
    this.contactService.reload();
  }

  changeSort(sort: 'latest' | 'oldest' | 'newest-first-message') {
    this.contactService.sort.set(sort);
    this.contactService.reload();
  }

  onScroll() {
    this.contactService.loadNextPage();
  }

  select(form: ContactFormModel) {
    this.contactService.selectedId.set(this.contactService.selectedId() === form.id ? null : form.id);
  }

  close() {
    this.contactService.selectedId.set(null);
  }

  private loadThread(id: number | null) {
    this.threadRequest?.unsubscribe();
    this.replyText = '';
    this.replyStatus = 'answered';
    if (id === null) {
      this.thread.set(null);
      return;
    }
    this.threadLoading.set(true);
    this.threadRequest = this.contactService.getContactForm(id).subscribe({
      next: thread => {
        this.thread.set(thread);
        this.threadLoading.set(false);
      },
      error: () => {
        this.threadLoading.set(false);
        this.contactService.selectedId.set(null);
      },
    });
  }

  sendReply() {
    const thread = this.thread();
    const message = this.replyText.trim();
    if (!thread || !message || this.sending()) {
      return;
    }
    this.sending.set(true);
    this.contactService.replyContactForm(thread.id, message, this.replyStatus).subscribe({
      next: res => {
        this.sending.set(false);
        this.replyText = '';
        this.thread.set(res.data);
        this.toastr.success(res.message || 'Reply sent.');
      },
      error: () => this.sending.set(false),
    });
  }

  setStatus(status: ContactStatus) {
    const thread = this.thread();
    if (!thread || thread.status === status) {
      return;
    }
    this.contactService.changeStatus(thread.id, status).subscribe({
      next: updated => {
        this.thread.set(updated);
        this.toastr.success(`Marked ${CONTACT_STATUS_LABELS[status].toLowerCase()}.`);
      },
    });
  }

  remove() {
    const thread = this.thread();
    if (!thread) {
      return;
    }
    this.contactService.deleteContactForm(thread.id).subscribe({
      next: () => this.toastr.success('Message deleted.'),
    });
  }

  badgeClass(status: ContactStatus): string {
    switch (status) {
      case 'open':
        return 'badge-warning';
      case 'answered':
        return 'badge-success';
      default:
        return 'badge-neutral';
    }
  }
}
