import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProductModel } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';

interface CategorySummary {
  category: string;
  skuCount: number;
  totalQty: number;
  totalValue: number;
  sharePercent: number;
}

@Component({
  selector: 'app-report',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss',
})
export class ReportComponent {
  private readonly productService = inject(ProductService);
  private readonly remoteProducts = toSignal(this.productService.getProducts());

  protected readonly isLoading = computed(() => this.remoteProducts() === undefined);
  protected readonly products = computed<ProductModel[]>(() => this.remoteProducts() ?? []);
  protected readonly threshold = signal(10);
  protected readonly thresholdOptions = [5, 10, 20] as const;

  protected readonly totalSkus = computed(() => this.products().length);

  protected readonly totalUnits = computed(() =>
    this.products().reduce((sum, item) => sum + item.product_qty, 0),
  );

  protected readonly totalValue = computed(() =>
    this.products().reduce((sum, item) => {
      const price = Number.parseFloat(item.product_price);
      return sum + (Number.isNaN(price) ? 0 : price) * item.product_qty;
    }, 0),
  );

  protected readonly categorySummary = computed<CategorySummary[]>(() => {
    const items = this.products();
    const grandTotalValue = this.totalValue();
    const map = new Map<string, { skuCount: number; totalQty: number; totalValue: number }>();

    for (const item of items) {
      const key = item.product_category.trim() || 'uncategorized';
      const price = Number.parseFloat(item.product_price);
      const lineValue = (Number.isNaN(price) ? 0 : price) * item.product_qty;
      const existing = map.get(key) ?? { skuCount: 0, totalQty: 0, totalValue: 0 };

      map.set(key, {
        skuCount: existing.skuCount + 1,
        totalQty: existing.totalQty + item.product_qty,
        totalValue: existing.totalValue + lineValue,
      });
    }

    return Array.from(map.entries())
      .map(([category, stats]) => ({
        category,
        ...stats,
        sharePercent:
          grandTotalValue > 0 ? Math.round((stats.totalValue / grandTotalValue) * 100) : 0,
      }))
      .sort((a, b) => b.totalValue - a.totalValue);
  });

  protected readonly lowStockItems = computed<ProductModel[]>(() => {
    const limit = this.threshold();
    return this.products()
      .filter((item) => item.product_qty <= limit)
      .sort((a, b) => a.product_qty - b.product_qty);
  });

  protected setThreshold(limit: number): void {
    this.threshold.set(limit);
  }
}
