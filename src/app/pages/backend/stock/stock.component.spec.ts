import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductModel } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import { StockComponent } from './stock.component';

const mockProducts: ProductModel[] = [
  {
    id: 1,
    product_name: 'Barcode Scanner',
    product_detail: 'USB 2D scanner',
    product_barcode: '1001',
    product_qty: 25,
    product_price: '1200.00',
    product_date: '2026-01-10',
    product_image: 'noimg.jpg',
    product_category: 'electronic',
    product_status: 1,
  },
  {
    id: 2,
    product_name: 'Thermal Paper Roll',
    product_detail: '80mm receipt paper',
    product_barcode: '1002',
    product_qty: 4,
    product_price: '45.00',
    product_date: '2026-01-12',
    product_image: 'noimg.jpg',
    product_category: 'stationery',
    product_status: 1,
  },
];

describe('StockComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockComponent],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: { getProducts: () => of(mockProducts) },
        },
      ],
    }).compileComponents();
  });

  it('should create and render stock items and KPI totals', async () => {
    const fixture = TestBed.createComponent(StockComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('Stock Management');
    expect(element.querySelectorAll('tbody tr').length).toBe(2);
    expect(element.textContent).toContain('Barcode Scanner');
    expect(element.textContent).toContain('Thermal Paper Roll');
  });

  it('should filter products by low stock status', async () => {
    const fixture = TestBed.createComponent(StockComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const buttons = Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('[aria-label="Filter by stock status"] button'),
    );
    const lowBtn = buttons.find((btn) => btn.textContent?.trim() === 'Low');
    lowBtn?.click();
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Thermal Paper Roll');
  });

  it('should adjust product quantity and open detail card', async () => {
    const fixture = TestBed.createComponent(StockComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const increaseBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Increase quantity for Barcode Scanner"]',
    );
    increaseBtn.click();
    fixture.detectChanges();

    const viewBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="View Barcode Scanner"]',
    );
    viewBtn.click();
    fixture.detectChanges();

    const detailCard: HTMLElement = fixture.nativeElement.querySelector('.stock-detail-card');
    expect(detailCard).toBeTruthy();
    expect(detailCard.textContent).toContain('26');
  });

  it('should delete a product from the list', async () => {
    const fixture = TestBed.createComponent(StockComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const deleteBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Delete Thermal Paper Roll"]',
    );
    deleteBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
    expect(fixture.nativeElement.textContent).not.toContain('Thermal Paper Roll');
  });
});
