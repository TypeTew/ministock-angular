import { SlicePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductModel } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';

type StockStatusFilter = 'all' | 'in-stock' | 'low-stock' | 'out-of-stock';

@Component({
  selector: 'app-stock',
  imports: [RouterLink, FormsModule, SlicePipe],
  templateUrl: './stock.component.html',
  styleUrl: './stock.component.scss',
})
export class StockComponent {
  private readonly productService = inject(ProductService);
  private readonly remoteProducts = toSignal(this.productService.getProducts());

  private readonly createdProducts = signal<ProductModel[]>([]);
  private readonly qtyOverrides = signal<Record<number, number>>({});
  private readonly removedIds = signal<number[]>([]);

  protected readonly isLoading = computed(() => this.remoteProducts() === undefined);
  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal('all');
  protected readonly stockFilter = signal<StockStatusFilter>('all');
  protected readonly showAddForm = signal(false);
  protected readonly selectedProduct = signal<ProductModel | null>(null);

  protected readonly newName = signal('');
  protected readonly newBarcode = signal('');
  protected readonly newCategory = signal('electronic');
  protected readonly newPrice = signal('100.00');
  protected readonly newQty = signal(10);
  protected readonly newDetail = signal('');
  protected readonly formError = signal('');

  protected readonly allProducts = computed<ProductModel[]>(() => {
    const base = [...this.createdProducts(), ...(this.remoteProducts() ?? [])];
    const removed = new Set(this.removedIds());
    const overrides = this.qtyOverrides();

    return base
      .filter((item) => !removed.has(item.id))
      .map((item) =>
        overrides[item.id] !== undefined ? { ...item, product_qty: overrides[item.id] } : item,
      );
  });

  protected readonly categories = computed<string[]>(() => {
    const set = new Set(
      this.allProducts()
        .map((item) => item.product_category.trim())
        .filter((category) => category.length > 0),
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  protected readonly filteredProducts = computed<ProductModel[]>(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();
    const status = this.stockFilter();

    return this.allProducts().filter((item) => {
      const matchesQuery =
        query.length === 0 ||
        item.product_name.toLowerCase().includes(query) ||
        item.product_barcode.toLowerCase().includes(query) ||
        item.product_detail.toLowerCase().includes(query);

      const matchesCategory = category === 'all' || item.product_category === category;

      const matchesStatus =
        status === 'all' ||
        (status === 'in-stock' && item.product_qty > 10) ||
        (status === 'low-stock' && item.product_qty > 0 && item.product_qty <= 10) ||
        (status === 'out-of-stock' && item.product_qty === 0);

      return matchesQuery && matchesCategory && matchesStatus;
    });
  });

  protected readonly totalSkus = computed(() => this.allProducts().length);
  protected readonly totalUnits = computed(() =>
    this.allProducts().reduce((sum, item) => sum + item.product_qty, 0),
  );
  protected readonly lowStockCount = computed(
    () =>
      this.allProducts().filter((item) => item.product_qty > 0 && item.product_qty <= 10).length,
  );
  protected readonly outOfStockCount = computed(
    () => this.allProducts().filter((item) => item.product_qty === 0).length,
  );

  protected setStockFilter(filter: StockStatusFilter): void {
    this.stockFilter.set(filter);
  }

  protected toggleAddForm(): void {
    this.showAddForm.update((open) => !open);
    this.formError.set('');
  }

  protected addProduct(): void {
    const name = this.newName().trim();
    const barcode = this.newBarcode().trim();
    const parsedPrice = Number.parseFloat(this.newPrice());
    const qty = Math.max(0, Math.trunc(Number(this.newQty()) || 0));

    if (!name || !barcode || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      this.formError.set('Please enter a valid product name, barcode, and price.');
      return;
    }

    const maxId = this.allProducts().reduce((max, item) => Math.max(max, item.id), 0);
    const created: ProductModel = {
      id: maxId + 1,
      product_name: name,
      product_barcode: barcode,
      product_category: this.newCategory().trim() || 'general',
      product_price: parsedPrice.toFixed(2),
      product_qty: qty,
      product_detail: this.newDetail().trim() || name,
      product_date: new Date().toISOString().slice(0, 10),
      product_image: 'noimg.jpg',
      product_status: qty > 0 ? 1 : 0,
    };

    this.createdProducts.update((items) => [created, ...items]);
    this.newName.set('');
    this.newBarcode.set('');
    this.newPrice.set('100.00');
    this.newQty.set(10);
    this.newDetail.set('');
    this.formError.set('');
    this.showAddForm.set(false);
  }

  protected adjustQty(product: ProductModel, delta: number): void {
    const nextQty = Math.max(0, product.product_qty + delta);
    this.qtyOverrides.update((current) => ({
      ...current,
      [product.id]: nextQty,
    }));

    if (this.selectedProduct()?.id === product.id) {
      this.selectedProduct.set({ ...product, product_qty: nextQty });
    }
  }

  protected viewProduct(product: ProductModel): void {
    this.selectedProduct.set(product);
  }

  protected closeDetail(): void {
    this.selectedProduct.set(null);
  }

  protected deleteProduct(id: number): void {
    this.removedIds.update((ids) => [...ids, id]);
    if (this.selectedProduct()?.id === id) {
      this.selectedProduct.set(null);
    }
  }
}
