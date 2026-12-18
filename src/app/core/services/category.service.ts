import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {Observable, map, tap} from 'rxjs';
import {CategoryModel} from '../models/category.model';

import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);

  #categories = signal<CategoryModel[]>([]);
  readonly categories = this.#categories.asReadonly();
  #loaded = signal(false);
  readonly loaded = this.#loaded.asReadonly();

  fetchCategories(): Observable<CategoryModel[]> {
    return this.http.get<ApiResponse<CategoryModel[]>>(environment.get_categories_url).pipe(
      map(res => res.data),
      tap(list => {
        this.#categories.set(list);
        this.#loaded.set(true);
      })
    );
  }

  createCategory(model: CategoryModel): Observable<CategoryModel> {
    return this.http.post<ApiResponse<CategoryModel>>(environment.create_category_url, toInput(model)).pipe(map(res => res.data));
  }

  updateCategory(id: number, model: CategoryModel): Observable<CategoryModel> {
    return this.http.post<ApiResponse<CategoryModel>>(environment.update_category_url, {category_id: id, ...toInput(model)}).pipe(map(res => res.data));
  }

  deleteCategory(id: number): Observable<null> {
    return this.http.post<ApiResponse<null>>(environment.delete_category_url, {category_id: id}).pipe(map(res => res.data));
  }
}

function toInput(model: CategoryModel) {
  return {
    name: model.name,
    blurb: model.blurb,
    sort_order: Number(model.sort_order) || 0,
  };
}
