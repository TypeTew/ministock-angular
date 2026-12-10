import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductModel } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import { DashboardComponent } from './dashboard.component';

const products: ProductModel[] = [
  {
    id: 1,
    product_detail: 'A product detail',
    product_name: 'Test Product',
    product_barcode: '1234567890',
    product_qty: 5,
    product_price: '100.00',
    product_date: '2026-01-01',
    product_image: 'noimg.jpg',
    product_category: 'electronic',
    product_status: 1,
  },
];

describe('DashboardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: { getProducts: () => of(products) },
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render products from the service', async () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Test Product');
    expect(element.querySelectorAll('tbody tr').length).toBe(1);
  });
});
