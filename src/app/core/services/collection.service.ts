import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {Observable, map, tap} from 'rxjs';
import {CollectionModel} from '../models/collection.model';
import {UploadedImageModel} from '../models/upload.model';
import {ApiResponse} from '../models/api-response.model';

import {environment} from '../../../environments/environment';
@Injectable({
  providedIn: 'root',
})
export class CollectionService {
  private http = inject(HttpClient);

  #collections = signal<CollectionModel[]>([]);
  readonly collections = this.#collections.asReadonly();
  #loaded = signal(false);
  readonly loaded = this.#loaded.asReadonly();

  fetchCollections(): Observable<CollectionModel[]> {
    return this.http.get<ApiResponse<CollectionModel[]>>(environment.get_collections_url).pipe(
      map(res => res.data),
      tap(list => {
        this.#collections.set(list);
        this.#loaded.set(true);
      })
    );
  }

  createCollection(model: CollectionModel): Observable<ApiResponse<CollectionModel>> {
    return this.http.post<ApiResponse<CollectionModel>>(environment.create_collection_url, toInput(model));
  }

  updateCollection(id: number, model: CollectionModel): Observable<ApiResponse<CollectionModel>> {
    return this.http.post<ApiResponse<CollectionModel>>(environment.update_collection_url, {collection_id: id, ...toInput(model)});
  }

  uploadCollectionImage(file: File): Observable<UploadedImageModel> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ApiResponse<UploadedImageModel>>(environment.upload_collection_image_url, form).pipe(map(res => res.data));
  }

  deleteCollection(id: number): Observable<null> {
    return this.http.post<ApiResponse<null>>(environment.delete_collection_url, {collection_id: id}).pipe(map(res => res.data));
  }
}

function toInput(model: CollectionModel) {
  return {
    name: model.name,
    kicker: model.kicker,
    intro: model.intro,
    story: model.story.filter(p => p.trim().length > 0),
    hero: {
      src: model.hero.src,
      alt: model.hero.alt,
      width: Number(model.hero.width) || undefined,
      height: Number(model.hero.height) || undefined,
      fit_to_box: !!model.hero.fit_to_box,
    },
    product_ids: model.product_ids,
    sort_order: Number(model.sort_order) || 0,
    is_published: model.is_published,
    notify: model.notify !== false,
  };
}
