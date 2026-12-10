import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductModel } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import { ReportComponent } from './report.component';

const mockProducts: ProductModel[] = [
  {
    id: 1,
    product_name: 'Monitor 27"',
    product_detail: 'IPS 4K Display',
    product_barcode: '2001',
    product_qty: 10,
    product_price: '500.00',
    product_date: '2026-02-01',
    product_image: 'noimg.jpg',
    product_category: 'electronic',
    product_status: 1,
  },
  {
    id: 2,
    product_name: 'USB Cable',
    product_detail: 'Type-C 2m',
    product_barcode: '2002',
    product_qty: 4,
    product_price: '50.00',
    product_date: '2026-02-02',
    product_image: 'noimg.jpg',
    product_category: 'accessory',
    product_status: 1,
  },
];

describe('ReportComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportComponent],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: { getProducts: () => of(mockProducts) },
        },
      ],
    }).compileComponents();
  });

  it('should create and compute total valuation and category breakdown', async () => {
    const fixture = TestBed.createComponent(ReportComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('Inventory & Valuation Report');
    // 10 * 500 + 4 * 50 = 5,200.00
    expect(element.textContent).toContain('5,200.00');
    expect(element.textContent).toContain('electronic');
    expect(element.textContent).toContain('accessory');
  });

  it('should update low-stock list when threshold button changes', async () => {
    const fixture = TestBed.createComponent(ReportComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    // Default threshold 10 includes both items (qty 4 and qty 10)
    const buttons = Array.from<HTMLButtonElement>(
      fixture.nativeElement.querySelectorAll('[aria-label="Stock threshold"] button'),
    );
    const threshold5 = buttons.find((btn) => btn.textContent?.includes('5'));
    threshold5?.click();
    fixture.detectChanges();

    const lowStockCard = fixture.nativeElement.querySelectorAll('table')[1];
    expect(lowStockCard.querySelectorAll('tbody tr').length).toBe(1);
    expect(lowStockCard.textContent).toContain('USB Cable');
  });
});
