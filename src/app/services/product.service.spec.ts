import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProductModel } from '../models/product.model';
import { ProductService } from './product.service';

const API_URL = 'https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/products';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should extract the product array from a response polluted with PHP warnings', () => {
    const body =
      '<br /><b>Deprecated</b>: Use #[\\ReturnTypeWillChange] on line 133<br />' +
      '[{"id":1,"product_detail":"Detail","product_name":"Test","product_barcode":"123","product_qty":5,' +
      '"product_price":"100.00","product_date":"2026-01-01","product_image":"noimg.jpg",' +
      '"product_category":"electronic","product_status":1}]' +
      '<br /><b>Deprecated</b>: something else<br />';

    let result: ProductModel[] | undefined;
    service.getProducts().subscribe((products) => (result = products));

    const request = httpMock.expectOne(API_URL);
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('text');

    request.flush(body);

    expect(result?.length).toBe(1);
    expect(result?.[0].product_name).toBe('Test');
  });

  it('should return an empty array when the request fails', () => {
    let result: ProductModel[] | undefined;
    service.getProducts().subscribe((products) => (result = products));

    const request = httpMock.expectOne(API_URL);
    request.flush('Server error', { status: 500, statusText: 'Server Error' });

    expect(result).toEqual([]);
  });

  it('should get a product by id', () => {
    const product: ProductModel = {
      id: 68,
      product_detail: 'Detail',
      product_name: 'Test',
      product_barcode: '123',
      product_qty: 5,
      product_price: '100.00',
      product_date: '2026-01-01',
      product_image: 'noimg.jpg',
      product_category: 'electronic',
      product_status: 1,
    };

    let result: ProductModel | null | undefined;
    service.getProductById('68').subscribe((value) => (result = value));

    const request = httpMock.expectOne(
      'https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/product/68',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('text');

    request.flush(JSON.stringify([product]));

    expect(result).toEqual(product);
  });

  it('should return null when a product is not found', () => {
    let result: ProductModel | null | undefined;
    service.getProductById('999').subscribe((value) => (result = value));

    const request = httpMock.expectOne(
      'https://www.itgenius.co.th/sandbox_api/ministockapi/public/api/product/999',
    );
    request.flush('[]');

    expect(result).toBeNull();
  });
});
