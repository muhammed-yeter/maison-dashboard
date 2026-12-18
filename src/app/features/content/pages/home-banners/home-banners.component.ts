import {Component, inject, OnInit, signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {finalize, forkJoin} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {resolveImageUrl} from '../../../../shared/components/product-image/product-image.component';
import {ContentService} from '../../../../core/services/content.service';
import {CollectionService} from '../../../../core/services/collection.service';
import {errorMessage, fieldErrors} from '../../../../shared/utils/http.util';
import {BannerPlacement, HomeBannerModel} from '../../../../core/models/content.model';
import {CollectionModel} from '../../../../core/models/collection.model';
import {environment} from '../../../../../environments/environment';

type BannerDraft = Omit<HomeBannerModel, 'placement' | 'updated_at'>;

interface BannerCard {
  placement: BannerPlacement;
  name: string;
  help: string;
  draft: BannerDraft;
  savedJson: string;
  updated_at: string | null;
  saving: boolean;
  errors: Record<string, string>;
}

@Component({
  selector: 'app-home-banners',
  imports: [DatePipe, FormsModule, PageTitleComponent, NoDataComponent, FieldErrorComponent],
  templateUrl: './home-banners.component.html',
  styleUrl: './home-banners.component.css'
})
export class HomeBannersComponent implements OnInit {
  private contentService = inject(ContentService);
  private collectionService = inject(CollectionService);
  private toastr = inject(ToastrService);

  loading = signal(true);
  failed = signal(false);
  collections = signal<CollectionModel[]>([]);
  cards: BannerCard[] = [];
  shopUrl = environment.storefront_url.replace(/\/+$/, '');

  ngOnInit() {
    forkJoin({banners: this.contentService.getBanners(), collections: this.collectionService.fetchCollections()})
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({banners, collections}) => {
          this.collections.set(collections);
          this.cards = [
            this.card('hero', 'Main picture', 'The large picture at the top of the home page. It is always shown and uses the chosen collection\'s title, text and cover picture.', banners.hero),
            this.card('feature', 'Featured edit', 'The wide picture lower on the home page. It shows the chosen collection\'s title, text and cover picture, and leads to it.', banners.feature),
          ];
        },
        error: () => this.failed.set(true),
      });
  }

  private card(placement: BannerPlacement, name: string, help: string, saved: HomeBannerModel | null): BannerCard {
    const draft: BannerDraft = {is_active: saved?.is_active ?? true, collection_id: saved?.collection_id ?? null};
    return {placement, name, help, draft, savedJson: JSON.stringify(draft), updated_at: saved?.updated_at ?? null, saving: false, errors: {}};
  }

  chosen(card: BannerCard): CollectionModel | undefined {
    return this.collections().find(c => c.id === card.draft.collection_id);
  }

  preview(collection: CollectionModel | undefined): string | null {
    return collection ? resolveImageUrl(collection.hero?.src) : null;
  }

  isDirty(card: BannerCard): boolean {
    return JSON.stringify(card.draft) !== card.savedJson;
  }

  discard(card: BannerCard) {
    card.draft = JSON.parse(card.savedJson);
    card.errors = {};
  }

  save(card: BannerCard) {
    const body: BannerDraft = {
      is_active: card.placement === 'hero' ? true : card.draft.is_active,
      collection_id: card.draft.collection_id === null ? null : Number(card.draft.collection_id),
    };
    if (!body.collection_id) {
      card.errors = {collection_id: 'Pick a collection.'};
      this.toastr.error('Pick a collection before saving.');
      return;
    }
    card.errors = {};
    card.saving = true;
    this.contentService.updateBanner(card.placement, body).pipe(finalize(() => card.saving = false)).subscribe({
      next: saved => {
        const fresh = this.card(card.placement, card.name, card.help, saved);
        card.draft = fresh.draft;
        card.savedJson = fresh.savedJson;
        card.updated_at = fresh.updated_at;
        this.toastr.success(`${card.name} saved. The home page shows it on its next visit.`);
      },
      error: (err: HttpErrorResponse) => {
        card.errors = fieldErrors(err);
        this.toastr.error(errorMessage(err));
      },
    });
  }
}
