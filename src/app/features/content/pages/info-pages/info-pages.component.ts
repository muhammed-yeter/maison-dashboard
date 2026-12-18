import {Component, inject, OnInit, signal} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {finalize} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {ContentService} from '../../../../core/services/content.service';
import {errorMessage, fieldErrors} from '../../../../shared/utils/http.util';
import {CONTENT_PLACEHOLDERS, InfoPageModel, InfoPageKey} from '../../../../core/models/content.model';
import {environment} from '../../../../../environments/environment';

interface SectionDraft {
  heading: string;
  bodyText: string;
  listText: string;
}

interface PageDraft {
  eyebrow: string;
  title: string;
  intro: string;
  accordion: boolean;
  updated: string;
  sections: SectionDraft[];
}

const SHOP_PATHS: Record<InfoPageKey, string> = {
  'about': '/about', 'delivery-returns': '/delivery-returns', 'faq': '/faq', 'privacy': '/privacy',
  'terms': '/terms', 'size-guide': '/size-guide',
};

@Component({
  selector: 'app-info-pages',
  imports: [NgClass, DatePipe, FormsModule, PageTitleComponent, NoDataComponent, FieldErrorComponent],
  templateUrl: './info-pages.component.html',
  styleUrl: './info-pages.component.css'
})
export class InfoPagesComponent implements OnInit {
  private contentService = inject(ContentService);
  private toastr = inject(ToastrService);

  placeholders = CONTENT_PLACEHOLDERS;
  pages = signal<InfoPageModel[]>([]);
  loading = signal(true);
  saving = signal(false);
  selected = signal<InfoPageModel | null>(null);
  errors = signal<Record<string, string>>({});
  draft: PageDraft | null = null;
  private savedJson = '';

  ngOnInit() {
    this.contentService.getPages().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: pages => {
        this.pages.set(pages);
        if (pages.length) {
          this.open(pages[0], true);
        }
      },
    });
  }

  shopLink(page: InfoPageModel): string {
    return environment.storefront_url.replace(/\/+$/, '') + SHOP_PATHS[page.page_key];
  }

  isDirty(): boolean {
    return !!this.draft && JSON.stringify(this.draft) !== this.savedJson;
  }

  open(page: InfoPageModel, force = false) {
    if (!force && this.selected()?.page_key === page.page_key) {
      return;
    }
    if (!force && this.isDirty() && !confirm('You have changes that aren\'t saved. Leave them?')) {
      return;
    }
    this.selected.set(page);
    this.errors.set({});
    this.draft = {
      eyebrow: page.eyebrow, title: page.title, intro: page.intro, accordion: page.accordion, updated: page.updated,
      sections: page.sections.map(s => ({
        heading: s.heading, bodyText: (s.body ?? []).join('\n\n'), listText: (s.list ?? []).join('\n'),
      })),
    };
    this.savedJson = JSON.stringify(this.draft);
  }

  addSection() {
    this.draft?.sections.push({heading: '', bodyText: '', listText: ''});
  }

  move(index: number, by: number) {
    const list = this.draft?.sections;
    if (!list || index + by < 0 || index + by >= list.length) {
      return;
    }
    const [item] = list.splice(index, 1);
    list.splice(index + by, 0, item);
  }

  removeSection(index: number) {
    this.draft?.sections.splice(index, 1);
  }

  discard() {
    const page = this.selected();
    if (page) {
      this.open(page, true);
    }
  }

  save() {
    const page = this.selected();
    const d = this.draft;
    if (!page || !d) {
      return;
    }
    const errors: Record<string, string> = {};
    if (!d.title.trim()) {
      errors['title'] = 'Give the page a title.';
    }
    d.sections.forEach((s, i) => {
      if (!s.heading.trim()) {
        errors[`sections[${i}].heading`] = d.accordion ? 'Write the question.' : 'Give the section a heading.';
      } else if (d.accordion && !s.bodyText.trim()) {
        errors[`sections[${i}].body`] = 'Write the answer.';
      }
    });
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      this.toastr.error('Some fields need a look before saving.');
      return;
    }
    const body = {
      eyebrow: d.eyebrow.trim(), title: d.title.trim(), intro: d.intro.trim(), accordion: d.accordion, updated: d.updated.trim(),
      sections: d.sections.map(s => {
        const paragraphs = s.bodyText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
        const points = s.listText.split('\n').map(p => p.trim()).filter(Boolean);
        return {heading: s.heading.trim(), ...(paragraphs.length ? {body: paragraphs} : {}), ...(points.length ? {list: points} : {})};
      }),
    };
    this.saving.set(true);
    this.contentService.updatePage(page.page_key, body).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: saved => {
        const merged = {...saved, name: page.name};
        this.pages.update(list => list.map(p => p.page_key === page.page_key ? merged : p));
        this.open(merged, true);
        this.toastr.success(`${page.name} saved. The shop shows it on its next visit.`);
      },
      error: (err: HttpErrorResponse) => {
        const found = fieldErrors(err);
        this.errors.set(found);
        this.toastr.error(errorMessage(err));
      },
    });
  }
}
