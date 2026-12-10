import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { ProductModel } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/';

  getProducts(): Observable<ProductModel[]> {
    return this.http.get(`${this.apiUrl}products`, { responseType: 'text' }).pipe(
      map((response) => this.parseProducts(response)),
      catchError(() => of<ProductModel[]>([])),
    );
  }

  getProductById(id: string): Observable<ProductModel | null> {
    return this.http
      .get(`${this.apiUrl}product/${encodeURIComponent(id)}`, { responseType: 'text' })
      .pipe(
        map((response) => this.parseProducts(response)[0] ?? null),
        catchError(() => of<ProductModel | null>(null)),
      );
  }

  /**
   * The sandbox API sometimes prepends/appends PHP deprecation warnings to the
   * JSON body. Those warnings can contain square brackets (for example
   * `#[\ReturnTypeWillChange]`), so find the actual JSON array and match its
   * closing bracket before parsing.
   */
  private parseProducts(response: string): ProductModel[] {
    const start = response.indexOf('[{');

    if (start === -1) {
      return [];
    }

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let index = start; index < response.length; index++) {
      const character = response[index];

      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (character === '\\') {
          escaped = true;
        } else if (character === '"') {
          inString = false;
        }
        continue;
      }

      if (character === '"') {
        inString = true;
      } else if (character === '[') {
        depth++;
      } else if (character === ']') {
        depth--;
        if (depth === 0) {
          return JSON.parse(response.slice(start, index + 1)) as ProductModel[];
        }
      }
    }

    return [];
  }
}
