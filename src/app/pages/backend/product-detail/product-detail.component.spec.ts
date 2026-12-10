import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductModel } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';
import { ProductDetailComponent } from './product-detail.component';

const product: ProductModel = {
  id: 68,
  product_detail: 'Product detail',
  product_name: 'Test Product',
  product_barcode: '1234567890',
  product_qty: 10,
  product_price: '100.00',
  product_date: '2026-01-01',
  product_image: 'noimg.jpg',
  product_category: 'electronic',
  product_status: 1,
};

describe('ProductDetailComponent', () => {
  let productResult: ProductModel | null;

  beforeEach(async () => {
    productResult = product;

    await TestBed.configureTestingModule({
      imports: [ProductDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '68' })) },
        },
        {
          provide: ProductService,
          useValue: { getProductById: () => of(productResult) },
        },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ProductDetailComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render product details', async () => {
    const fixture = TestBed.createComponent(ProductDetailComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Test Product');
    expect(text).toContain('1234567890');
    expect(text).toContain('100.00');
  });

  it('should show a not found message when the product is missing', async () => {
    productResult = null;

    const fixture = TestBed.createComponent(ProductDetailComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Product not found.');
  });
});
