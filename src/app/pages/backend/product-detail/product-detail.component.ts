import { Component, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);

  protected readonly productId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' },
  );

  protected readonly productResource = resource({
    params: () => this.productId(),
    loader: async ({ params }) => {
      if (!params) {
        return null;
      }

      return firstValueFrom(this.productService.getProductById(params));
    },
  });

  protected readonly imageBaseUrl =
    'https://www.itgenius.co.th/sandbox_api/ministockapi/public/images/stock/';

  protected productImage(image: string): string {
    return `${this.imageBaseUrl}${image || 'noimg.jpg'}`;
  }
}
